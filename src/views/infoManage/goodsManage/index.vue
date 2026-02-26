<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="产品名称" prop="Name">
              <el-input v-model="queryParams.Name" placeholder="请输入产品名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="售卖状态" prop="salesStatus">
              <el-select v-model="queryParams.salesStatus" placeholder="请选择售卖状态" clearable>
                <el-option v-for="item in saleStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="显示状态" prop="showStatus">
              <el-select v-model="queryParams.showStatus" placeholder="请选择显示状态" clearable>
                <el-option v-for="item in displayStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never" class="goods-card">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain :disabled="ids.length === 0" @click="handleUpdateSalesStatus(true)">上架</el-button>
          </el-col>

          <el-col :span="1.5">
            <el-button plain :disabled="ids.length === 0" @click="handleUpdateSalesStatus(false)">下架</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain type="danger" :disabled="ids.length === 0" @click="handleBatchDelete">批量删除</el-button>
          </el-col>

          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        style="height: 100vh"
        v-loading="loading"
        border
        :data="goodsList"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        highlight-current-row
        show-overflow-tooltip
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="编号" align="center" prop="code" />
        <el-table-column label="产品名称" align="center" prop="name" />
        <el-table-column label="产品分类" align="center" prop="categoryName" />
        <el-table-column label="价格区间" align="center">
          <template #default="scope">
            <span v-if="scope.row.minPrice !== undefined && scope.row.maxPrice !== undefined">
              {{ scope.row.minPrice }} - {{ scope.row.maxPrice }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="售卖状态" align="center" prop="salesStatus">
          <template #default="scope">
            <el-switch
              v-model="scope.row.salesStatus"
              :active-value="true"
              :inactive-value="false"
              @change="(val) => handleUpdateSalesStatus(val, scope.row)"
            />
          </template>
        </el-table-column>

        <el-table-column label="显示状态" align="center" prop="showStatus">
          <template #default="scope">
            <el-switch v-model="scope.row.showStatus" :active-value="true" :inactive-value="false" disabled />
          </template>
        </el-table-column>

        <el-table-column label="库存" align="center" prop="inventory" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="scope.row.salesStatus ? '请先下架后再编辑' : '编辑'" placement="top">
              <el-button link type="primary" :disabled="scope.row.salesStatus" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip :content="scope.row.salesStatus ? '请先下架后再删除' : '删除'" placement="top">
              <el-button link type="danger" :disabled="scope.row.salesStatus" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>

            <el-tooltip content="库存管理" placement="top">
              <el-button link type="primary" @click="handleInventory(scope.row)">库存管理</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 库存管理 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body>
      <el-table v-loading="dialog.loading" :data="dialog.table.list" ref="tableRef" row-key="id">
        <el-table-column type="index" label="序号" align="center" width="80" />
        <el-table-column label="规格" align="center" prop="name" />
        <el-table-column label="产地类型" prop="originType" align="center">
          <template #default="{ row }">
            {{ row.originType === 1 ? '国产气' : '进口气' }}
          </template>
        </el-table-column>

        <el-table-column label="销售价" align="center" prop="price" />
        <el-table-column label="库存" align="center" prop="inventory" width="150">
          <template #default="scope">
            <el-input-number v-model="scope.row.inventory" :min="0" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="是否显示" align="center" prop="showStatus" width="120">
          <template #default="scope">
            <el-switch v-model="scope.row.showStatus" :active-value="true" :inactive-value="false" disabled />
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <pagination
          v-show="dialog.table.total > 0"
          :total="dialog.table.total"
          v-model:page="dialog.table.pageNum"
          v-model:limit="dialog.table.pageSize"
          @pagination="loadDialogList"
        />
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitInventoryForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="GoodsManage" lang="ts">
import {
  getGoodsList,
  addGoods,
  updateGoods,
  deleteGoods,
  getGoodsDetail,
  updateSkuItem,
  updateSalesStatus,
  deleteBatchGoods
} from '@/api/infoManage/goodsManage/index';
import { goodsVO, goodsQuery, goodsForm } from '@/api/infoManage/goodsManage/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const goodsList = ref<goodsVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const router = useRouter();

const currentRow = ref(null);
// 售卖状态下拉选项
const saleStatusOptions = ref<{ value: string; label: string }[]>([
  { value: '0', label: '停售' },
  { value: '1', label: '在售' }
]);
// 显示状态下拉选项
const displayStatusOptions = ref<{ value: string; label: string }[]>([
  { value: '0', label: '隐藏' },
  { value: '1', label: '显示' }
]);

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const initQueryParams: goodsQuery = {
  pageNum: 1,
  pageSize: 30,
  code: '',
  Name: '',
  salesStatus: '',
  showStatus: ''
};

const initFormData: goodsForm = {
  id: '',
  code: '', // 编号
  Name: '', // 商品名称
  salesStatus: null, // 售卖状态
  showStatus: null // 显示状态
};
const data = reactive<PageData<goodsForm, goodsQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    code: [{ required: true, message: '编号不能为空', trigger: 'blur' }],
    name: [{ required: true, message: '商品名称不能为空', trigger: 'blur' }],
    price: [{ required: true, message: '价格不能为空', trigger: 'blur' }],
    salesStatus: [{ required: true, message: '售卖状态不能为空', trigger: 'change' }],
    showStatus: [{ required: true, message: '显示状态不能为空', trigger: 'change' }],
    inventory: [{ required: true, message: '库存不能为空', trigger: 'blur' }]
  }
});
const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  loading: false,
  visible: false,
  type: '',
  title: '',
  table: {
    list: [],
    total: 0,
    pageNum: 1,
    pageSize: 30
  }
});

const handleRowClick = (row: goodsVO) => {
  currentRow.value = row;
};

/** 查询商品列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getGoodsList(queryParams.value);
    console.log('接口返回数据:', res);
    goodsList.value = res.rows || res.data || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取商品列表失败:', error);
    proxy?.$modal.msgError('获取商品列表失败');
  } finally {
    loading.value = false;
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 新增按钮操作 */
const handleAdd = () => {
  router.push('/infoManage/goodsManageForm');
};

/** 库存管理按钮操作 */
const handleInventory = async (row: goodsVO) => {
  dialog.value.visible = true;
  dialog.value.title = `库存管理`;
  currentRow.value = row;
  dialog.value.table.pageNum = 1;
  try {
    await loadDialogList();
  } catch (error) {
    proxy?.$modal.msgError('获取库存信息失败');
  }
};

/** 修改按钮操作 */
const handleUpdate = async (row: goodsVO) => {
  if (row.salesStatus) {
    proxy?.$modal.msgWarning('商品在售中，请先下架后再编辑');
    return;
  }
  router.push({
    path: '/infoManage/goodsManageForm',
    query: {
      id: row.id,
      operationType: 'edit'
    }
  });
};

/** 提交库存管理表单 */
const submitInventoryForm = async () => {
  try {
    for (const sku of dialog.value.table.list) {
      await updateSkuItem(sku.spuId, sku);
    }
    proxy?.$modal.msgSuccess('更新成功');
    dialog.value.visible = false;
    getList();
  } catch (error) {
    console.log('更新库存失败:', error);
    proxy?.$modal.msgError('更新库存失败');
  }
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  resetForm();
};

/** 表单重置 */
const resetForm = () => {
  form.value = {
    code: '',
    name: '',
    price: 0,
    salesStatus: '',
    showStatus: '',
    inventory: 0
  };
  formRef.value?.resetFields();
};

// 多选框选中数据
const handleSelectionChange = (selection: goodsVO[]) => {
  ids.value = selection.map((item) => item.id);
  console.log('勾选的idsss', ids.value);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 删除按钮操作 */
const handleDelete = async (row?: goodsVO) => {
  if (row.salesStatus) {
    proxy?.$modal.msgWarning('商品在售中，请先下架后再删除');
    return;
  }
  await proxy?.$modal.confirm('确认删除商品编号为"' + row.name + '"的数据项？');
  try {
    await deleteGoods(row.id);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } catch (error) {
    proxy?.$modal.msgError('删除失败');
  }
};

const loadDialogList = async () => {
  dialog.value.loading = true;
  try {
    // 根据商品ID获取SKU列表
    const res = await getGoodsDetail(currentRow.value.id);
    dialog.value.table.list = (res.data.skus || []).map((item) => ({
      ...item,
      inventory: Number(item.inventory)
    }));
    dialog.value.table.total = res.data.skus?.length || 0;
  } catch (error) {
    proxy?.$modal.msgError('获取SKU列表失败');
    dialog.value.table.list = [];
    dialog.value.table.total = 0;
  } finally {
    dialog.value.loading = false;
  }
};

/** 单个 / 批量 上架下架 */
const handleUpdateSalesStatus = async (salesStatus: boolean, row?: any) => {
  const targetIds = row ? [row.id] : ids.value;
  if (!targetIds.length) return;
  const statusText = salesStatus ? '上架' : '下架';
  try {
    await proxy?.$modal.confirm(`确认${statusText}选中的数据？`);
    await updateSalesStatus({
      ids: targetIds,
      salesStatus
    });

    proxy?.$modal.msgSuccess(`${statusText}成功`);
    getList();
  } catch (error) {
    if (row) {
      row.salesStatus = !salesStatus;
    }
  }
};

/** 批量删除 */
const handleBatchDelete = async () => {
  console.log('IDSSS', ids.value);
  await proxy?.$modal.confirm(`确认删除选中的 ${ids.value.length} 条数据？`);
  try {
    await deleteBatchGoods(ids.value as string[]);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } catch (error) {
    proxy?.$modal.msgError('删除失败');
  }
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
  min-height: 100vh;
  box-sizing: border-box;
}

.goods-card {
  min-height: calc(100vh - 32px); // 减去 padding
  display: flex;
  flex-direction: column;

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: visible;
  }

  :deep(.el-table) {
    flex: 1;
  }

  :deep(.pagination-container) {
    margin-top: 16px;
    flex-shrink: 0;
  }
}
</style>
