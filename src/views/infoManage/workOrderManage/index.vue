<template>
  <div :class="['view-content', { 'no-padding': isIndexComponent }]">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto" class="query-form">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="工单编号" prop="orderNo">
                  <el-input v-model="queryParams.orderNo" placeholder="请输入工单编号" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="客户姓名" prop="customerName">
                  <el-input v-model="queryParams.customerName" placeholder="请输入客户姓名" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="客户电话" prop="customerPhone">
                  <el-input v-model="queryParams.customerPhone" placeholder="请输入客户电话" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="单位名称" prop="companyName">
                  <el-input v-model="queryParams.companyName" placeholder="请输入单位名称" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="单位代码" prop="creditCode">
                  <el-input v-model="queryParams.creditCode" placeholder="请输入单位代码" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="工单类型" prop="orderType">
                  <el-select v-model="queryParams.orderType" placeholder="请选择工单类型" clearable>
                    <el-option v-for="item in order_type" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>

              <template v-if="isIndexComponent">
                <el-col :span="6">
                  <el-form-item label="所属供应站" prop="shopId">
                    <el-tree-select
                      default-expand-all
                      v-model="queryParams.shopId"
                      :data="deptList"
                      clearable
                      placeholder="请选择"
                      :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                      check-strictly
                      :render-after-expand="false"
                    />
                  </el-form-item>
                </el-col>
              </template>
              <template v-else>
                <el-col :span="6">
                  <el-form-item label="状态" prop="status">
                    <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                      <el-option v-for="dict in order_status" :key="dict.value" :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </template>

              <el-col :span="6" class="text-right">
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
      <template #header>
        <el-row :gutter="10">
          <template v-if="isIndexComponent && queryParams.status === '0'">
            <el-button type="primary" icon="User" :disabled="!selectionList.length" @click="handleOpenDialog(null, 'Assign')">批量指派人员</el-button>
          </template>
          <template v-if="!isIndexComponent">
            <el-col :span="1.5">
              <el-checkbox v-model="queryParams.onlyWaitProcess" @change="handleQuery"> 只看待处理的工单</el-checkbox>
            </el-col>
            <el-col :span="1.5">
              <el-checkbox v-model="queryParams.onlyWaitAssignShop" @change="handleQuery"> 只看待分配供应站的工单</el-checkbox>
            </el-col>
          </template>

          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        style="height: 100vh"
        v-loading="loading"
        border
        :data="workOrderList"
        @selection-change="handleSelectionChange"
        show-overflow-tooltip
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="工单编号" align="center" prop="orderNo" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="市区街道" align="center">
          <template #default="scope"> {{ fullAddress(scope.row) }} </template>
        </el-table-column>
        <el-table-column label="详细地址" align="center" prop="addressDetail">
          <template #default="scope"> {{ scope.row.addressDetail + (scope.row?.houseNumber ? ' 门牌号:' + scope.row.houseNumber : '') }} </template>
        </el-table-column>
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="工单类型" align="center" prop="orderType" width="100">
          <!-- 钢瓶租赁的工单直接完成，没有处理操作的过程,直接展示在工单列表！ -->
          <template #default="scope">
            {{ selectDictLabel(order_type, scope.row.orderType) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            {{ selectDictLabel(order_status, scope.row.status) }}
          </template>
        </el-table-column>

        <el-table-column label="所属供应站" align="center" prop="shopName" width="100">
          <template #default="{ row }">
            <span v-if="row.shopId">{{ row.shopName }} </span>
            <el-button link type="primary" v-else @click="allocationDept(row)">待分配</el-button>
          </template>
        </el-table-column>
        <el-table-column label="处理人员" align="center" prop="handlerName" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="完成时间" align="center" prop="completeTime" />
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="200" fixed="right">
          <template #default="scope">
            <el-button v-if="!isIndexComponent" link type="primary" @click="handleOpenDialog(scope.row, OperationType.Detail)">详情</el-button>
            <!-- 用途为居民个人工单的开户复审，自动完成工单（审批通过） -->
            <el-button
              v-if="scope.row.status === WorkOrderStatus.WaitProcess"
              link
              type="primary"
              @click="handleOpenDialog(scope.row, OperationType.Dispose)"
              >处理</el-button
            >
            <el-button
              v-if="scope.row.status === WorkOrderStatus.WaitAssign"
              link
              type="primary"
              @click="handleOpenDialog(scope.row, OperationType.Assign)"
              >指派</el-button
            >
            <el-button
              v-if="scope.row.status === WorkOrderStatus.WaitAllocation"
              link
              type="primary"
              @click="handleOpenDialog(scope.row, OperationType.Allocation)"
              >分配站点</el-button
            >
            <el-button
              v-if="[WorkOrderStatus.WaitAssign, WorkOrderStatus.WaitAllocation, WorkOrderStatus.WaitProcess].includes(scope.row.status)"
              link
              type="danger"
              @click="handleOpenDialog(scope.row, OperationType.Abandon)"
              >废弃</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <workForm
      v-model:visible="dialog.visible"
      :row="currentRow"
      :type="dialog.type"
      @refresh="getList"
      :multipleAssign="multipleAssign"
      :selectionList="selectionList"
    />
  </div>
</template>

<script setup name="WorkOrder" lang="ts">
import { getWorkOrderList, deleteWorkOrder } from '@/api/infoManage/workOrderManage/index';
import { useRoute } from 'vue-router';
import { workOrderVO, workOrderQuery, OperationType, WorkOrderTypeMap, WorkOrderStatus } from '@/api/infoManage/workOrderManage/types';
import workForm from './workForm.vue';
import { listDept } from '@/api/system/dept';
import { DeptVO } from '@/api/system/dept/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const { order_type, order_status } = toRefs(proxy?.useDict('order_type', 'order_status'));
import { selectDictLabel } from '@/utils/ruoyi';
const workOrderList = ref<workOrderVO[]>([]);
const selectionList = ref<workOrderVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const currentRow = ref<workOrderVO>(null);
const queryFormRef = ref<ElFormInstance>();
const multipleAssign = ref(false);
const deptList = ref<DeptVO[]>([]);

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

const queryParams = ref<workOrderQuery>({
  pageNum: 1,
  pageSize: 30,
  orderNo: '',
  customerName: '',
  customerPhone: '',
  shopId: '',
  companyName: '',
  creditCode: '',
  orderType: '',
  status: null,
  onlyWaitProcess: null,
  onlyWaitAssignShop: null,
  handlerId: undefined
});

const dialog = ref<DialogConfig<any>>({
  title: '',
  visible: false,
  type: ''
});

/** 查询工单列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getWorkOrderList(queryParams.value);
    const rows = res.rows || [];
    workOrderList.value = rows.map((item: any) => {
      const wo = item.workOrder;
      const bizKey = WorkOrderTypeMap[wo.orderType];
      const biz = item[bizKey] || {};
      return {
        id: wo.id,
        orderNo: wo.orderNo,
        orderType: wo.orderType,
        customerId: wo.customerId,
        status: wo.status,
        shopId: wo.shopId,
        shopName: wo.shopName,
        handlerName: wo.handlerName,
        createTime: wo.createTime,
        assignTime: wo.assignTime,
        completeTime: wo.completeTime,
        householderName: biz.householderName || biz.contact || '',
        contactMobile: biz.contactMobile || biz.phone || '',
        idCardNo: biz.idCardNo || biz.identityNumber || '',
        cityName: biz.cityName || '',
        districtName: biz.districtName || '',
        streetName: biz.streetName || '',
        villageName: biz.villageName || '',
        houseNumber: biz.houseNumber || '',
        addressDetail: biz.addressDetail || biz.address || '',
        companyName: biz.companyName || '',
        creditCode: biz.creditCode || '',
        remark: biz.remark || ''
      };
    });
    total.value = res.total || 0;
    loading.value = false;
  } catch (error) {
    console.error('获取工单列表失败:', error);
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.componentData,
  async (newVal) => {
    if (newVal?.from === 'index') {
      queryParams.value.status = '0';
    }
    if (!newVal?.queryParams) return;
    queryParams.value = {
      ...queryParams.value,
      ...newVal.queryParams,
      pageNum: 1
    };

    await getList();
  },
  { immediate: true, deep: true }
);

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

/** 打开弹窗 */
const handleOpenDialog = (row: workOrderVO, type: string) => {
  console.log('打开对话框:', type, row);
  if (!row) {
    multipleAssign.value = true;
    if (selectionList.value.length) {
      const shopIdSet = new Set(selectionList.value.map((item) => item.shopId));
      if (shopIdSet.size > 1) {
        ElMessage.warning('所选工单属于不同供应站，无法批量操作！');
        return;
      }
    }
  } else {
    multipleAssign.value = false;
  }
  currentRow.value = row;
  dialog.value.type = type;
  dialog.value.visible = true;
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: workOrderVO[]) => {
  selectionList.value = selection;
};

//分配站点
const allocationDept = (row: workOrderVO) => {
  handleOpenDialog(row, 'Allocation');
};

const fullAddress = (row: workOrderVO) => {
  return [row.cityName, row.districtName, row.streetName].filter(Boolean).join('-');
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

/** 查询部门列表 */
const getDepList = async () => {
  const res = await listDept();
  if (res.data) {
    const treeData = proxy?.handleTree<DeptVO>(res.data, 'deptId');
    deptList.value = treeData || [];
    console.log('部门列表返回==', deptList.value);
  }
};

onMounted(async () => {
  await getList();
  await getDepList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
.no-padding {
  padding: 0;
}
</style>
