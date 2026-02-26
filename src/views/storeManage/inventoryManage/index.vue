<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="产品编码" prop="commodityCode">
              <el-input v-model="queryParams.commodityCode" placeholder="请输入产品编码" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="产品名称" prop="commodityName">
              <el-input v-model="queryParams.commodityName" placeholder="请输入产品名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="助记码" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入助记码" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="类别" prop="categoryId">
              <el-tree-select
                v-model="queryParams.categoryId"
                :data="categoryOptions"
                placeholder="请选择类别"
                clearable
                check-strictly
                :render-after-expand="false"
                ref="categoryTreeRef"
                default-expand-all
                @change="handleCategoryChange"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>
    <div class="flex flex-justify-between">
      <div class="view-left mr-[16px]">
        <CustomTree :tree-list="treeList" @node-click="handleDeptClick"></CustomTree>
      </div>
      <div class="flex-1 overflow-auto h-[100vh]">
        <el-card shadow="never">
          <template #header>
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <!-- <el-button plain icon="Download" @click="handleExport">导出</el-button> -->
              </el-col>
              <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
            </el-row>
          </template>

          <el-table
            style="height: 100vh"
            v-loading="loading"
            border
            :data="warehouseStoreList"
            @selection-change="handleSelectionChange"
            show-overflow-tooltip
          >
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="仓库" align="center" prop="warehouseName" />
            <el-table-column label="仓位" align="center" prop="positionName" />
            <el-table-column label="产品编码" align="center" prop="commodityCode" />
            <el-table-column label="产品名称" align="center" prop="commodityName" />
            <el-table-column label="类别" align="center" prop="categoryName" />
            <el-table-column label="助记码" align="center" prop="code" />
            <el-table-column label="规格型号" align="center" prop="specName" />
            <el-table-column label="计量单位" align="center" prop="unit" />
            <el-table-column label="现存量" align="center" prop="inventory" />
            <el-table-column label="可用量" align="center">
              <template #default="{ row }">
                {{ (row.expectedInboundQuantity || 0) - (row.expectedOutboundQuantity || 0) }}
              </template>
            </el-table-column>

            <el-table-column label="预计入库量" align="center" prop="expectedInboundQuantity" width="100" />
            <el-table-column label="预计出库量" align="center" prop="expectedOutboundQuantity" width="100" />
            <!-- <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-tooltip content="详情" placement="top">
                  <el-button link type="primary" @click="handleUpdate(scope.row)">详情</el-button>
                </el-tooltip>
              </template>
            </el-table-column> -->
          </el-table>

          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="getList"
          />
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup name="Inventory" lang="ts">
import { getInventory } from '@/api/storeManage/inventoryManage/index';
import { steelCylinderQuery } from '@/api/storeManage/inventoryManage/types';
import { getWarehouseTreeList } from '@/api/storeManage/warehouseManage/index';
import { categoryTree } from '@/api/erp/commodityCategroy/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const warehouseStoreList = ref<any[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const currentNode = ref<any>(null);
const categoryOptions = ref<any[]>([]);
const categoryTreeRef = ref(null);
const treeList = ref<any[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initQueryParams: steelCylinderQuery = {
  pageNum: 1,
  pageSize: 30,
  commodityCode: '',
  commodityName: '',
  code: '',
  categoryId: undefined,
  warehouseId: undefined,
  positionId: undefined
};

const data = reactive({
  queryParams: { ...initQueryParams }
});

const { queryParams } = toRefs(data);

/** 查询仓库库存列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getInventory(queryParams.value);
    warehouseStoreList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取仓库库存列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const transformCategoryTree = (data) => {
  if (!data || !Array.isArray(data)) return [];
  const result: any[] = [];
  data.forEach((parent) => {
    const parentNode = {
      value: String(parent.id),
      label: parent.name,
      children: [] as any[]
    };
    if (parent.categories && parent.categories.length > 0) {
      parentNode.children = parent.categories.map((child) => ({
        value: child.id,
        label: child.name
      }));
    }

    result.push(parentNode);
  });

  return result;
};

/** 获取产品分类树 */
const getCategoryTree = async () => {
  try {
    const res = await categoryTree();
    if (res.data && res.data.length) {
      categoryOptions.value = transformCategoryTree(res.data);
      console.log('分类树数据:', categoryOptions.value);
    }
  } catch (error) {
    console.error('获取产品分类失败:', error);
  }
};

const makeTreeData = (data: any[] = []) => {
  const warehouses = data.map((w) => ({
    id: w.id,
    label: w.name,
    children:
      w.positions?.map((p) => ({
        id: p.id,
        label: p.name
      })) ?? []
  }));
  return [
    {
      id: '-1',
      label: '全部',
      children: warehouses
    }
  ];
};

/** 获取仓库树数据 */
const loadWarehouseTree = async () => {
  try {
    const res = await getWarehouseTreeList();
    treeList.value = makeTreeData(res.data) || [];
    console.log('仓库树数据:', treeList.value);
  } catch (error) {
    console.error('获取仓库树失败:', error);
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
  queryParams.value.warehouseId = null;

  handleQuery();
};

// 多选框选中数据
const handleSelectionChange = (selection: any[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 修改按钮操作 */
const handleUpdate = async (row?: any) => {
  console.log('查看库存详情', row);
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'biz/warehouse/store/export',
    {
      ...queryParams.value
    },
    `warehouse_store_${new Date().getTime()}.xlsx`
  );
};

const handleDeptClick = (node: any) => {
  console.log('父组件拿到节点数据:', node);
  currentNode.value = node;
  // 点击"全部"节点，清空筛选条件
  if (node.id === '-1') {
    queryParams.value.warehouseId = undefined;
    queryParams.value.positionId = undefined;
  } else if (node.id) {
    queryParams.value.warehouseId = node.id;
  }
  // 重新查询列表
  queryParams.value.pageNum = 1;
  getList();
};

const handleCategoryChange = (value) => {
  queryParams.value.categoryId = null;
  queryParams.value.categoryType = null;
  // 顶级分类
  if (['1', '2', '3'].includes(value)) {
    queryParams.value.categoryType = value;
  } else {
    queryParams.value.categoryId = value;
  }
  getList();
};

onMounted(() => {
  loadWarehouseTree();
  getList();
  getCategoryTree();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
</style>
