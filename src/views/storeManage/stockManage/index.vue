<template>
  <div class="view-content" :class="isIndexComponent ? 'bg-white' : ''">
    <div v-if="isIndexComponent" class="flex align-center tab-wrap width-[100%] mb-[20px]">
      <div
        v-for="(item, index) in tabList"
        :key="index"
        class="tab-item"
        :class="index == activeTabIndex ? 'active' : ''"
        @click="onChangeTab(index)"
      >
        {{ item.title }}
      </div>
    </div>
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="入库单号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入入库单号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="入库仓库" prop="warehouseId" v-if="!isIndexComponent">
              <el-select v-model="queryParams.warehouseId" placeholder="请选择入库仓库" clearable>
                <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="供应商" prop="supplierId" v-if="!isIndexComponent">
              <el-select v-model="queryParams.supplierId" placeholder="请选择" clearable>
                <el-option v-for="item in supplierList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status" v-if="!isIndexComponent">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>

            <el-form-item label="入库类型" prop="source" v-if="!isIndexComponent">
              <el-select v-model="queryParams.source" placeholder="请选择" clearable>
                <el-option v-for="item in sourceOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="关联单号" prop="purchaseOrderCode" v-if="!isIndexComponent">
              <el-input v-model="queryParams.purchaseOrderCode" placeholder="请输入关联单号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>
    <div class="flex-1 overflow-auto">
      <el-card shadow="never">
        <template #header v-if="!isIndexComponent">
          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="primary" plain icon="Plus" @click="handleOperation(null, 'add')">新增</el-button>
            </el-col>
            <el-col :span="1.5"> </el-col>

            <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
          </el-row>
        </template>

        <el-table
          style="height: 100vh"
          v-loading="loading"
          border
          :data="cylinderList"
          @selection-change="handleSelectionChange"
          show-overflow-tooltip
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="入库单号" align="center" prop="code" />
          <el-table-column label="入库仓库" align="center" prop="wareHouseName" />
          <el-table-column label="供应商" align="center" prop="supplierName" />
          <el-table-column label="关联单号" align="center" prop="purchaseOrderCode" />
          <!-- 0-待提交；1-待审核；2-审核成功；3-审核失败 -->
          <el-table-column label="入库状态" align="center" prop="statusName" />
          <el-table-column label="入库类型" align="center" prop="sourceName" />
          <el-table-column label="入库数量" align="center" prop="total" />
          <el-table-column label="入库金额" align="center" prop="amount" />
          <el-table-column label="入库时间" align="center" prop="preparedTime" />
          <el-table-column label="制单人" align="center" prop="preparedName" />
          <el-table-column label="创建时间" align="center" prop="preparedTime" />
          <el-table-column label="操作" align="left" fixed="right" class-name="small-padding fixed-width" width="160">
            <template #default="scope">
              <!-- 0-待提交；1-待审核；2-审核成功；3-审核失败 -->
              <el-tooltip content="编辑" placement="top" v-if="scope.row.status === 0">
                <el-button link type="primary" @click="handleOperation(scope.row, 'edit')">编辑</el-button>
              </el-tooltip>
              <el-tooltip content="提交" placement="top" v-if="scope.row.status === 0">
                <el-button link type="primary" @click="handleOperation(scope.row, 'commit')">提交</el-button>
              </el-tooltip>

              <el-tooltip content="审核" placement="top" v-if="scope.row.status === 1 && scope.row.pendingApprovalTaskId">
                <el-button link type="primary" @click="handleOperation(scope.row, 'audit')">审核</el-button>
              </el-tooltip>

              <el-tooltip content="详情" placement="top" v-if="scope.row.status === 2 || scope.row.status === 3">
                <el-button link type="primary" @click="handleOperation(scope.row, 'detail')"> 详情</el-button>
              </el-tooltip>
              <el-tooltip content="删除" placement="top" v-if="scope.row.status === 0">
                <el-button link type="danger" @click="handleOperation(scope.row, 'delete')">删除</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>

        <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
      </el-card>
    </div>
  </div>
</template>

<script setup name="Stock" lang="ts">
import { getStock, stockCommit, stockyDelete } from '@/api/storeManage/stockManage/index';
import { stockQuery, stockVO } from '@/api/storeManage/stockManage/types';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import { stockAdd, stockDetail } from '@/api/storeManage/stockManage/index';
import { getProductSupplierList } from '@/api/erp/productSupplier/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const cylinderList = ref<stockVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const warehouseList = ref<any[]>([]);
const supplierList = ref<any[]>([]);

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});
const tabList = ref([
  { title: '待提交', status: '0' },
  { title: '待我审核', status: '1' }
]);
const activeTabIndex = ref(0);

// 下拉选项数据
const statusOptions = ref<{ value: string; label: string }[]>([
  { value: '0', label: '待提交' },
  { value: '1', label: '待审核' },
  { value: '2', label: '审核成功' },
  { value: '3', label: '审核失败' }
]);

const sourceOptions = ref<{ value: string; label: string }[]>([
  { value: '1', label: '产品入库' },
  { value: '2', label: '盘盈入库' }
]);

const queryFormRef = ref<ElFormInstance>();

const initQueryParams: stockQuery = {
  pageNum: 1,
  pageSize: 30,
  code: '',
  warehouseId: '',
  supplierId: '',
  status: '',
  source: '',
  purchaseOrderCode: ''
};

const data = reactive({
  queryParams: { ...initQueryParams }
});

const { queryParams } = toRefs(data);

/** 查询入库列表 */
const getList = async () => {
  loading.value = true;
  try {
    loading.value = true;
    const res = await getStock(queryParams.value);
    cylinderList.value = (res as any).rows || [];
    total.value = (res as any).total || 0;
    loading.value = false;
  } catch (error) {
    console.error('获取入库列表失败:', error);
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
const handleOperation = async (row: stockVO, type: string) => {
  if (type === 'add') {
    proxy?.$router.push({
      path: '/storeManage/stockManageForm',
      query: {}
    });
  } else if (type === 'edit' || type === 'audit' || type === 'detail') {
    proxy?.$router.push({
      path: '/storeManage/stockManageForm',
      query: {
        id: row.id,
        operationType: type,
        approvalTaskId: row.pendingApprovalTaskId || '', //审批任务Id
        auditInstanceId: row.auditInstanceId || '' //流程实例id
      }
    });
  } else if (type === 'commit') {
    await stockCommit(row.id);
    proxy?.$modal.msgSuccess('提交成功');
    getList();
  } else if (type === 'delete') {
    await proxy?.$modal.confirm('是否确认删除出库单号为"' + row?.code + '"的数据项？');
    try {
      await stockyDelete(row?.id as number);
      proxy?.$modal.msgSuccess('删除成功');
      getList();
    } catch (error) {
      console.error('删除失败:', error);
    }
  }
};

// 多选框选中数据
const handleSelectionChange = (selection: stockVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'gasCylinder/stock/export',
    {
      ...queryParams.value
    },
    `stock_${new Date().getTime()}.xlsx`
  );
};

// 获取仓库列表
const getWarehouseListData = async () => {
  try {
    const res = await getWarehouseList();
    warehouseList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取仓库列表失败：', error);
  }
};

// 获取供应商列表
const getSupplierListData = async () => {
  try {
    const res = await getProductSupplierList();
    supplierList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取供应商列表失败：', error);
  }
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

const activeTabItem = computed(() => {
  return tabList.value[activeTabIndex.value];
});

const onChangeTab = async (index: number) => {
  activeTabIndex.value = index;
  queryParams.value.status = tabList.value[index].status;
  queryParams.value.pendingMyApproval = index === 1;
  await getList();
};

onMounted(async () => {
  if (isIndexComponent.value) {
    queryParams.value.status = activeTabItem.value.status;
  }
  await getList();
  await getWarehouseListData();
  await getSupplierListData();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
.tab-wrap {
  border-bottom: 1px solid #eee;
}
.tab-item {
  padding: 8px 16px;
  position: relative;
  cursor: pointer;
  &.active {
    color: #4daee1;
    &:after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 2px;
      background: #4daee1;
    }
  }
}
.border {
  border: 1px solid #eee;
}
.border-right {
  border-right: 1px solid #eee;
}
.bg-white {
  background-color: #fff;
}
</style>
