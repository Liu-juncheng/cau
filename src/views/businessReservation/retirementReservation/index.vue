<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户编号" prop="customerNo">
              <el-input v-model="queryParams.customerNo" placeholder="请输入客户编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="户主姓名" prop="householderName">
              <el-input v-model="queryParams.householderName" placeholder="请输入户主姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="联系电话" prop="contactMobile">
              <el-input v-model="queryParams.contactMobile" placeholder="请输入联系电话" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位名称" prop="companyName">
              <el-input v-model="queryParams.companyName" placeholder="请输入单位名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位代码名称" prop="creditCode">
              <el-input v-model="queryParams.creditCode" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="审核状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option v-for="item in account_close_status" :key="item.value" :label="item.label" :value="item.value" />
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

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="accountList" show-overflow-tooltip @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="客户编号" align="center" prop="customerNo" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="配送地址" align="center" prop="addressDetail" />
        <el-table-column label="用途" align="center" prop="gasUsage">
          <template #default="scope">
            <span>{{ selectDictLabel(gas_usage, scope.row.gasUsage) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="保证金" align="center" prop="refundAmount" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <span>{{ selectDictLabel(account_close_status, scope.row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="提交送气工" align="center" prop="handlerName" width="110" />
        <el-table-column label="所属供应站" align="center" prop="shopName" width="100" />
        <el-table-column label="工单号" align="center" prop="orderNo" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="查看客户签字文件" placement="top">
              <el-button link type="primary" @click="handleViewCustomerSign(scope.row)">退户凭证</el-button>
            </el-tooltip>
            <el-tooltip content="回收清单" placement="top">
              <el-button link type="primary" @click="handleRecycle(scope.row)">回收清单</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 回收清单弹窗 -->
    <el-dialog v-model="recycleDialogVisible" title="回收清单" width="50%" append-to-body>
      <el-table v-loading="recycleLoading" :data="recycleList" border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="姓名" align="center" prop="payerName" />
        <el-table-column label="YSP35.5数量" align="center" prop="qtyYsp355" />
        <el-table-column label="YSP11.8数量" align="center" prop="qtyYsp118" />
      </el-table>
      <template #footer>
        <el-button @click="recycleDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="RetirementReservation" lang="ts">
import { getRetirementReservationList, getReviewStatusOptions } from '@/api/businessReservation/retirementReservation/index';
import {
  RetirementReservationForm,
  RetirementReservationQuery,
  RetirementReservationVO
} from '@/api/businessReservation/retirementReservation/types';

import { getDeposit } from '@/api/infoManage/clientManage/index';
import { BizBottleDepositOrderVO } from '@/api/infoManage/clientManage/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, account_close_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'account_close_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';

const accountList = ref<RetirementReservationVO[]>([]);
const recycleDialogVisible = ref(false);
const recycleLoading = ref(false);
const recycleList = ref<BizBottleDepositOrderVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 下拉选项数据
const reviewStatusOptions = ref<{ value: string; label: string }[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initFormData: RetirementReservationForm = {
  customerNo: '',
  householderName: '',
  contactMobile: '',
  idCardNo: '',
  addressDetail: '',
  floor: '',
  refundAmount: undefined,
  status: undefined,
  companyName: '',
  creditCode: '',
  handlerName: '',
  shopId: undefined,
  workOrderId: undefined
};

const data = reactive<PageData<RetirementReservationForm, RetirementReservationQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    customerNo: '',
    householderName: '',
    contactMobile: '',
    companyName: '',
    creditCode: '',
    status: undefined
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

/** 查询退户预约列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getRetirementReservationList(queryParams.value);
    accountList.value = (res.rows || []).map((item) => {
      return {
        ...item,
        shopName: item.shop?.shopName,
        handlerName: item.workOrder?.handlerName,
        orderNo: item.workOrder?.orderNo
      };
    });
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取退户预约列表失败:', error);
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
const handleSelectionChange = (selection: RetirementReservationVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 查看客户签字文件 */
const handleViewCustomerSign = async (row?: RetirementReservationVO) => {
  if (row?.closeReceiptFile) {
    window.open(row.closeReceiptFile, '_blank');
  } else {
    proxy?.$modal.msgWarning('文件不存在');
  }
};

/** 回收清单 */
const handleRecycle = async (row: RetirementReservationVO) => {
  recycleDialogVisible.value = true;
  recycleLoading.value = true;
  try {
    const res = await getDeposit({ customerId: row.customerId, statusList: ['1', '2'] });
    recycleList.value = res.rows || [];
  } catch (error) {
    console.error('获取回收清单失败:', error);
    proxy?.$modal.msgError('获取回收清单失败');
  } finally {
    recycleLoading.value = false;
  }
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'retirementReservation/export',
    {
      ...queryParams.value
    },
    `retirementReservation_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
</style>
