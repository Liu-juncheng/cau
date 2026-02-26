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
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto">
            <el-row :gutter="16">
              <el-col :span="6">
                <el-form-item label="调拨单号" prop="code">
                  <el-input v-model="queryParams.code" placeholder="请输入调拨单号" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="调入仓库" prop="toWarehouseId">
                  <el-select v-model="queryParams.toWarehouseId" placeholder="请选择调入仓库" clearable>
                    <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                    <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="提交供应站" prop="shopId">
                  <el-tree-select
                    default-expand-all
                    v-model="queryParams.shopId"
                    :data="deptList"
                    clearable
                    placeholder="请选择"
                    :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                    check-strictly
                    :render-after-expand="false"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="提交人" prop="submitter">
                  <el-input v-model="queryParams.submitter" placeholder="请输入提交人" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :span="6" class="text-right">
                <el-form-item>
                  <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
                  <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>
    <el-card shadow="never">
      <template v-if="!isAsComponent" #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 55vh" v-loading="loading" border :data="tableData" show-overflow-tooltip>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="调拨单号" align="center" prop="code" min-width="150" />
        <el-table-column label="调入仓库" align="center" prop="toWarehouseName" min-width="120" />
        <el-table-column label="提交供应站" align="center" prop="shopName" min-width="120" />
        <el-table-column label="调拨数量" align="center" prop="total" min-width="100" />
        <el-table-column label="调拨时间" align="center" prop="transferTime" min-width="160" />
        <el-table-column label="状态" align="center" prop="statusName" min-width="100" />
        <el-table-column label="制单人" align="center" prop="preparedName" min-width="100" />
        <el-table-column label="创建时间" align="center" prop="createTime" min-width="160" />
        <el-table-column label="操作" align="left" fixed="right" class-name="small-padding fixed-width" width="280">
          <template #default="scope">
            <!-- 0:待提交 1待审核 2审核成功 3审核失败 -->
            <template v-if="scope.row.status == 0">
              <el-tooltip content="编辑" placement="top">
                <el-button link type="primary" @click="onEditItem(scope.$index)">编辑</el-button>
              </el-tooltip>
              <el-tooltip content="提交" placement="top">
                <el-button link type="primary" @click="onSubmitItem(scope)">提交</el-button>
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button link type="primary" @click="onDeleteItem(scope)">删除</el-button>
              </el-tooltip>
            </template>
            <template v-if="scope.row.status == 1">
              <el-tooltip content="编辑" placement="top">
                <el-button link type="primary" @click="onEditItem(scope.$index)">编辑</el-button>
              </el-tooltip>
              <el-tooltip content="审核" placement="top">
                <el-button link type="primary" @click="onExamineItem(scope)">审核</el-button>
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button link type="primary" @click="onDeleteItem(scope)">删除</el-button>
              </el-tooltip>
            </template>
            <template v-if="scope.row.status == 2 || scope.row.status == 3">
              <el-tooltip content="详情" placement="top">
                <el-button link type="primary" @click="onOpenDetail(scope)">详情</el-button>
              </el-tooltip>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
  </div>
  <!-- 弹窗 -->
  <!-- 新增/编辑 -->
  <template v-if="editFormVisible">
    <editForm v-model="editFormVisible" :rowData="activeItem" @submit="onSubmitForm" @close="initActiveIndex" />
  </template>
  <template v-if="examineFormVisible">
    <examine-form v-model="examineFormVisible" :rowData="activeItem" @submit="onSubmitExamine" @close="initActiveIndex" />
  </template>
  <template v-if="detailVisible">
    <detail v-model="detailVisible" :id="activeItem.id" @close="initActiveIndex" />
  </template>
</template>

<script setup name="Transfer" lang="ts">
import { ref, reactive, toRefs, getCurrentInstance, onMounted } from 'vue';
import type { ComponentInternalInstance } from 'vue';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import { listDept } from '@/api/system/dept';
import { DeptVO } from '@/api/system/dept/types';
import editForm from './components/editForm';
import examineForm from './components/examineForm';
import detail from './components/detail';
import { transfer, transferDelete, commitAudit } from '@/api/storeManage/transferManage/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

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
const tableData = ref<any[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const warehouseList = ref<any[]>([]);
const deptList = ref<any[]>([]);

const editFormVisible = ref(false); // 新增
const examineFormVisible = ref(false); // 审核
const detailVisible = ref(false); // 详情

// 下拉选项数据
const statusOptions = ref<{ value: string; label: string }[]>([
  { value: '0', label: '待提交' },
  { value: '1', label: '待审核' },
  { value: '2', label: '审核成功' },
  { value: '3', label: '审核失败' }
]);

const queryFormRef = ref<ElFormInstance>();

const initQueryParams = {
  pageNum: 1,
  pageSize: 30,
  code: '', // 调拨单号
  toWarehouseId: '', // 调入仓库
  status: '', // 状态
  shopId: undefined, // 提交供应站
  submitter: '', // 提交人
  pendingMyApproval: false // 是否是待我审批
};

const data = reactive({
  queryParams: { ...initQueryParams }
});

const { queryParams } = toRefs(data);

const activeIndex = ref(-1);
const activeItem = computed(() => {
  return activeIndex.value >= 0 ? tableData.value[activeIndex.value] : {};
});
const isAsComponent = computed(() => {
  return props.componentData && Object.keys(props.componentData).length > 0;
}); // 是否作为组件使用
const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
}); // 是否是首页的组件
const activeTabItem = computed(() => {
  return tabList.value[activeTabIndex.value];
});
/*钩子*/
onMounted(() => {
  console.log('isIndexComponent', isIndexComponent.value);
  if (isIndexComponent.value) {
    queryParams.value.status = activeTabItem.value.status;
  }
  getList();
  getWarehouseListData();
  getDepList();
});
/*函数*/
// 切换tab
function onChangeTab(index) {
  activeTabIndex.value = index;
  queryParams.value.status = tabList.value[index].status;
  queryParams.value.pendingMyApproval = index === 1;
  getList();
}
/*打开弹窗*/
function onToggleDetailTc(visible) {
  detailVisible.value = visible;
  switch (visible) {
    case false:
      initActiveIndex();
      break;
  }
}
function onToggleEditFormTc(visible) {
  editFormVisible.value = visible;
  switch (visible) {
    case false:
      activeIndex.value = -1;
      break;
  }
}
function onToggleExamineFormTc(visible) {
  examineFormVisible.value = visible;
  switch (visible) {
    case false:
      activeIndex.value = -1;
      break;
  }
}
//审核
function onExamineItem(scope) {
  const index = scope.$index;
  activeIndex.value = index;
  onToggleExamineFormTc(true);
}
//提交审核
function onSubmitExamine(obj = {}) {
  getList();
  initActiveIndex();
}
/** 查询调拨单列表 */
function onSubmitForm(obj = {}) {
  getList();
  initActiveIndex();
}
function initActiveIndex() {
  activeIndex.value = -1;
}
async function getList() {
  loading.value = true;
  try {
    loading.value = true;
    const res = await transfer(queryParams.value);
    total.value = (res as any).total || 0;
    tableData.value =
      (res as any).rows ||
      [].map((item, index) => {
        return {
          indexNo: index + 1,
          ...item,
          statusName: statusOptions.value.find((option) => option.value === String(item.status))?.label || ''
        };
      });
    loading.value = false;
  } catch (error) {
    console.error('获取盘库列表失败:', error);
  } finally {
    loading.value = false;
  }
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 新增按钮操作 */
function handleAdd() {
  onToggleEditFormTc(true);
}
function onEditItem(index) {
  activeIndex.value = index;
  onToggleEditFormTc(true);
}
function onOpenDetail(scope) {
  const index = scope.$index;
  activeIndex.value = index;
  onToggleDetailTc(true);
}

async function onDeleteItem(scope) {
  const row = scope.row;
  await proxy?.$modal.confirm('是否确认删除调拨单号为"' + row?.code + '"的数据项？');
  try {
    await transferDelete({ id: row.id });
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } catch (e) {
    console.log('删除失败：', e);
    proxy?.$modal.msgError('删除失败');
    return;
  }
}
async function onSubmitItem(scope) {
  const row = scope.row;
  await proxy?.$modal.confirm('是否确认提交调拨单号为"' + row?.code + '"的数据项？');
  try {
    await commitAudit({ id: row.id });
    proxy?.$modal.msgSuccess('提交成功');
    getList();
  } catch (e) {
    console.log('提交失败：', e);
    proxy?.$modal.msgError('提交失败');
    return;
  }
}

/** 查询仓库列表 */
const getWarehouseListData = async () => {
  try {
    const res = await getWarehouseList({});
    warehouseList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取仓库列表失败：', error);
  }
};

/** 查询部门列表 */
const getDepList = async () => {
  try {
    const res = await listDept();
    if (res.data) {
      const treeData = proxy?.handleTree<DeptVO>(res.data, 'deptId');
      deptList.value = treeData || [];
    }
  } catch (error) {
    console.error('获取部门列表失败：', error);
  }
};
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
