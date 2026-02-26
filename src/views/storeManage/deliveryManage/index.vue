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
                <el-form-item label="出库单号" prop="code">
                  <el-input v-model="queryParams.code" placeholder="请输入出库单号" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="供应站" prop="shopId">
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
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                    <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="关联单号" prop="mallOrderCode">
                  <el-input v-model="queryParams.mallOrderCode" placeholder="请输入关联单号" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item>
                  <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                  <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header v-if="!isIndexComponent">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleOperation(null, 'add')">新增</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="deliveryList" show-overflow-tooltip @selection-change="handleSelectionChange">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="出库单号" align="center" prop="code" min-width="150" />
        <el-table-column label="供应站" align="center" prop="shopName" min-width="120" />
        <el-table-column label="关联单号" align="center" prop="mallOrderCode" min-width="150" />
        <el-table-column label="出库状态" align="center" prop="statusName" min-width="100" />
        <el-table-column label="出库数量" align="center" prop="total" min-width="100" />
        <el-table-column label="出库类型" align="center" prop="sourceName" min-width="120" />
        <el-table-column label="出库金额" align="center" prop="amount" min-width="120" />
        <el-table-column label="出库时间" align="center" prop="preparedTime" min-width="160" />
        <el-table-column label="制单人" align="center" prop="preparedName" min-width="100" />
        <el-table-column label="创建时间" align="center" prop="preparedTime" min-width="160" />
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
</template>

<script setup name="Delivery" lang="ts">
import { deliveryQuery, deliveryVO } from '@/api/storeManage/deliveryManage/types';
import { getDelivery, deliveryDelete, deliveryCommit } from '@/api/storeManage/deliveryManage/index';
import { getProductSupplierList } from '@/api/erp/productSupplier/index';

import { listDept, getDept } from '@/api/system/dept';
import { DeptVO } from '@/api/system/dept/types';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();

const deliveryList = ref<deliveryVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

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

const supplierList = ref<any[]>([]);
const deptList = ref<any[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initQueryParams: deliveryQuery = {
  pageNum: 1,
  pageSize: 30,
  code: '', // 出库单号
  shopId: undefined, // 供应站
  status: '', // 状态
  mallOrderCode: '' // 关联单号
};

const data = reactive({
  queryParams: { ...initQueryParams }
});

const { queryParams } = toRefs(data);

/** 查询出库单列表 */
const getList = async () => {
  loading.value = true;
  try {
    loading.value = true;
    const res = await getDelivery(queryParams.value);
    deliveryList.value = (res as any).rows || [];
    total.value = (res as any).total || 0;
    loading.value = false;
  } catch (error) {
    console.error('获取出库单列表失败:', error);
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

// 多选框选中数据
const handleSelectionChange = (selection: deliveryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 操作按钮处理 */
const handleOperation = async (row: deliveryVO | null, type: string) => {
  if (type === 'add') {
    proxy?.$router.push({
      path: '/storeManage/deliveryForm',
      query: {}
    });
  } else if (type === 'edit' || type === 'audit' || type === 'detail') {
    proxy?.$router.push({
      path: '/storeManage/deliveryForm',
      query: {
        id: row?.id,
        operationType: type,
        approvalTaskId: row.pendingApprovalTaskId || '', //审批任务Id
        auditInstanceId: row.auditInstanceId || '' //流程实例id
      }
    });
  } else if (type === 'commit') {
    try {
      await deliveryCommit(row?.id as string);
      proxy?.$modal.msgSuccess('提交成功');
      getList();
    } catch (error) {
      console.error('提交失败:', error);
    }
  } else if (type === 'delete') {
    await proxy?.$modal.confirm('是否确认删除出库单号为"' + row?.code + '"的数据项？');
    try {
      await deliveryDelete(row?.id as number);
      proxy?.$modal.msgSuccess('删除成功');
      getList();
    } catch (error) {
      console.error('删除失败:', error);
    }
  }
};

/** 查询部门列表 */
const getDepList = async () => {
  loading.value = true;
  const res = await listDept();
  if (res.data) {
    const treeData = proxy?.handleTree<DeptVO>(res.data, 'deptId');
    deptList.value = treeData || [];
    console.log('供应站部门列表返回==', deptList.value);
  }
  loading.value = false;
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

const activeTabItem = computed(() => {
  return tabList.value[activeTabIndex.value];
});

const onChangeTab = async (index) => {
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
  await getDepList();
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
