<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户编号" prop="customerNo">
              <el-input v-model="queryParams.customerNo" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item label="客户姓名" prop="householderName">
              <el-input v-model="queryParams.householderName" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="contactMobile">
              <el-input v-model="queryParams.contactMobile" placeholder="请输入" clearable @keyup.enter="handleQuery" />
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
      <el-table
        style="height: 100vh"
        v-loading="loading"
        border
        :data="bottleReturnRecordList"
        show-overflow-tooltip
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="客户编号" align="center" prop="customerNo" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="详细地址" align="center" prop="addressDetail" />
        <el-table-column label="用途" align="center" prop="gasUsage">
          <template #default="scope">
            {{ selectDictLabel(gas_usage, scope.row.gasUsage) }}
          </template>
        </el-table-column>
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="租瓶数量" align="center">
          <template #default="scope">
            <el-tooltip effect="dark" placement="top" :content="`YSP355：${scope.row.returnQtyYsp355}，YSP118：${scope.row.returnQtyYsp118}`">
              <span>
                {{ (scope.row.returnQtyYsp355 || 0) + (scope.row.returnQtyYsp118 || 0) }}
              </span>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column label="金额" align="center" prop="refundAmount" />
        <el-table-column label="所属供应站" align="center" prop="shopName" width="100" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <span>{{ selectDictLabel(account_close_status, scope.row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="处理人员" align="center" prop="handlerName" />
        <el-table-column label="工单号" align="center" prop="orderNo" />
        <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button link type="primary" @click="handleView(scope.row)" v-if="scope.row.returnReceiptFile">签字单据</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="BottleReturn" lang="ts">
import { getBottleReturnRecordList, getBottleReturnRecord } from '@/api/businessReservation/bottleReturn/index';
import { BottleReturnRecordForm, BottleReturnRecordQuery, BottleReturnRecordVO } from '@/api/businessReservation/bottleReturn/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, account_close_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'account_close_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';

const bottleReturnRecordList = ref<BottleReturnRecordVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const initFormData: BottleReturnRecordForm = {
  id: undefined,
  householderName: '',
  contactMobile: '',
  idCardNo: '',
  addressDetail: '',
  gasUsage: undefined,
  refundAmount: undefined,
  shopId: undefined,
  status: 0,
  handlerId: undefined,
  workOrderId: undefined,
  remark: '',
  customerId: undefined,
  gasAccountId: undefined,
  depositOrderId: undefined,
  legalPersonName: '',
  creditCode: '',
  landlinePhone: '',
  floor: '',
  cityName: '',
  districtName: '',
  streetName: '',
  villageName: '',
  cityCode: '',
  districtCode: '',
  streetCode: '',
  villageCode: '',
  longitude: undefined,
  latitude: undefined,
  businessLicenseUrl: '',
  customerSignFile: '',
  handlerSignFile: '',
  returnQtyYsp355: undefined,
  returnQtyYsp118: undefined
};

const data = reactive<PageData<BottleReturnRecordForm, BottleReturnRecordQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    customerNo: '',
    householderName: '',
    contactMobile: '',
    companyName: '',
    creditCode: '',
    status: ''
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const getList = async () => {
  loading.value = true;
  const res = await getBottleReturnRecordList(queryParams.value);
  bottleReturnRecordList.value = (res.rows || []).map((item) => {
    return {
      ...item,
      shopName: item.shop?.shopName,
      handlerName: item.workOrder?.handlerName,
      orderNo: item.workOrder?.orderNo
    };
  });

  total.value = res.total;
  loading.value = false;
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

/** 多选框选中数据 */
const handleSelectionChange = (selection: BottleReturnRecordVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

const handleView = async (row: BottleReturnRecordVO) => {
  if (row.returnReceiptFile) {
    window.open(row.returnReceiptFile, '_blank');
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
}
</style>
