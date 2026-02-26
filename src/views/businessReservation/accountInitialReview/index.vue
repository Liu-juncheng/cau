<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户姓名" prop="householderName">
              <el-input v-model="queryParams.householderName" placeholder="请输入户主姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="contactMobile">
              <el-input v-model="queryParams.contactMobile" placeholder="请输入联系电话" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位名称" prop="companyName">
              <el-input v-model="queryParams.companyName" placeholder="请输入单位名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位代码" prop="creditCode">
              <el-input v-model="queryParams.creditCode" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option v-for="item in account_audit_status" :key="item.value" :label="item.label" :value="item.value" />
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
          <!-- <el-col :span="1.5">
              <el-button plain icon="Download" @click="handleExport">导出</el-button>
            </el-col> -->
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="accountList" show-overflow-tooltip @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="配送地址" align="center" prop="addressDetail" />
        <el-table-column label="用途" align="center" prop="gasUsageName" />
        <el-table-column label="楼层" align="center" prop="floor" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            {{ selectDictLabel(account_audit_status, scope.row.status) }}
          </template>
        </el-table-column>
        <el-table-column label="切断阀" align="center">
          <template #default="scope">
            <el-button v-if="scope.row.cutOffValvePhoto" link type="primary" @click="handleViewImage(scope.row.cutOffValvePhoto)">查看</el-button>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="熄火保护装置" align="center" width="120">
          <template #default="scope">
            <el-button v-if="scope.row.flameProtectionPhoto" link type="primary" @click="handleViewImage(scope.row.flameProtectionPhoto)"
              >查看</el-button
            >
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="提交送气工" align="center" prop="handlerName" width="100" />
        <el-table-column label="所属供应站" align="center" prop="shopName" width="100" />
        <el-table-column label="工单号" align="center" prop="orderNo" />
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 图片预览对话框 -->
    <el-dialog v-model="imageDialogVisible" title="图片预览" width="600px">
      <div class="text-center">
        <el-image :src="currentImageUrl" fit="contain" style="width: 100%; height: 500px" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="AccountInitialReview" lang="ts">
import { getAccountInitialReviewList } from '@/api/businessReservation/accountInitialReview/index';
import { AccountInitialReviewForm, AccountInitialReviewQuery, AccountInitialReviewVO } from '@/api/businessReservation/accountInitialReview/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, account_audit_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'account_audit_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';

const accountList = ref<AccountInitialReviewVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const imageDialogVisible = ref(false);
const currentImageUrl = ref('');

// 下拉选项数据
const reviewStatusOptions = ref<{ value: string; label: string }[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initFormData: AccountInitialReviewForm = {
  gasUsage: '',
  householderName: '',
  contactMobile: '',
  idCardNo: '',
  cityCode: '',
  districtCode: '',
  streetCode: '',
  addressDetail: '',
  longitude: 0,
  latitude: 0,
  floor: '',
  landlinePhone: '',
  businessLicenseUrl: '',
  legalPersonName: '',
  companyName: '',
  creditCode: '',
  applyCustomerIdCard: '',
  status: 0,
  cutOffValvePhoto: '',
  flameProtectionPhoto: '',
  workOrderId: 0,
  courierId: 0,
  shopId: 0,
  remark: ''
};

const data = reactive<PageData<AccountInitialReviewForm, AccountInitialReviewQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    gasUsage: '',
    householderName: '',
    contactMobile: '',
    idCardNo: '',
    cityCode: '',
    districtCode: '',
    streetCode: '',
    addressDetail: '',
    companyName: '',
    creditCode: '',
    status: ''
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

/** 查询开户初审列表 */
const getList = async () => {
  loading.value = true;
  const res = await getAccountInitialReviewList(queryParams.value);
  accountList.value = (res.rows || []).map((item) => {
    return {
      ...item,
      shopName: item.shop?.shopName,
      handlerName: item.workOrder?.handlerName,
      orderNo: item.workOrder?.orderNo
    };
  });
  total.value = res.total || 0;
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

// 多选框选中数据
const handleSelectionChange = (selection: AccountInitialReviewVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 查看图片 */
const handleViewImage = (imageUrl: string) => {
  currentImageUrl.value = imageUrl;
  imageDialogVisible.value = true;
};

/** 审核按钮操作 */
const handleReview = async (row?: AccountInitialReviewVO) => {
  console.log('审核开户申请', row);
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'accountInitialReview/export',
    {
      ...queryParams.value
    },
    `accountInitialReview_${new Date().getTime()}.xlsx`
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
