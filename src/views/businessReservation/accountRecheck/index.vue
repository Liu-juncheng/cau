<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户编号" prop="customerNo">
              <el-input v-model="queryParams.customerNo" placeholder="请输入客户编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户姓名" prop="householderName">
              <el-input v-model="queryParams.householderName" placeholder="请输入客户姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="contactMobile">
              <el-input v-model="queryParams.contactMobile" placeholder="请输入客户电话" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位名称" prop="companyName">
              <el-input v-model="queryParams.companyName" placeholder="请输入单位名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位代码名称" prop="creditCode">
              <el-input v-model="queryParams.creditCode" placeholder="请输入单位代码名称" clearable @keyup.enter="handleQuery" />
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
            <el-button type="success" plain @click="handleBatchApprove">批量通过</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain @click="handleBatchReject">批量拒绝</el-button>
          </el-col> -->
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="accountList" @selection-change="handleSelectionChange" show-overflow-tooltip>
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="客户编号" align="center" prop="customerNo" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="配送地址" align="center" prop="addressDetail" />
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
        <el-table-column label="用途" align="center" prop="gasUsageName" />
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="提交送气工" align="center" prop="handlerName" />
        <el-table-column label="派送安检员" align="center" prop="inspectorId" />
        <el-table-column label="工单号" align="center" prop="orderNo" />
        <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="用户协议" placement="top">
              <el-button type="primary" link @click="previewContract(scope.row)">查看</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 图片预览对话框 -->
    <el-dialog v-model="imageDialogVisible" title="图片预览" width="600px">
      <div class="text-center">
        <el-image :src="currentImageUrl" fit="contain" style="width: 100%; height: 500px" />
      </div>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="70%" append-to-body>
      <el-form ref="formRef" :model="form" label-width="120px" label-position="right">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名：">
              <span>{{ form.householderName }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="AccountInitialReview" lang="ts">
import { getAccountRecheck, accountRecheckDetail } from '@/api/businessReservation/accountRecheck/index';
import { AccountRecheckQuery, AccountRecheckVO, AccountRecheckForm } from '@/api/businessReservation/accountRecheck/types';
import { selectDictLabel } from '@/utils/ruoyi';
import { queryContracts } from '@/api/infoManage/workOrderManage/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, account_audit_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'account_audit_status', 'gas_usage'));
const accountList = ref<AccountRecheckVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const imageDialogVisible = ref(false);
const currentImageUrl = ref('');

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();
const auditFormRef = ref<ElFormInstance>();

const initQueryParams: AccountRecheckQuery = {
  pageNum: 1,
  pageSize: 30,
  customerNo: '',
  householderName: '',
  contactMobile: '',
  companyName: '',
  creditCode: ''
};

const initFormData: AccountRecheckForm = {
  id: undefined,
  gasUsage: 0,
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
  precheckWorkOrderId: 0,
  courierId: 0,
  inspectorId: 0,
  shopId: 0,
  gasAccountId: 0,
  auditRemark: '',
  remark: ''
};

const initAuditFormData = {
  id: '',
  status: '1',
  remark: ''
};

const data = reactive<PageData<AccountRecheckForm, AccountRecheckQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {}
});

const auditData = reactive({
  auditForm: { ...initAuditFormData },
  auditRules: {
    status: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { auditForm, auditRules } = toRefs(auditData);

const dialog = ref({
  visible: false,
  title: ''
});

const auditDialog = ref({
  visible: false,
  title: '开户复审'
});

/** 查询开户复审列表 */
const getList = async () => {
  loading.value = true;
  try {
    loading.value = true;
    const res = await getAccountRecheck(queryParams.value);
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
  } catch (error) {
    console.error('获取开户复审列表失败:', error);
    proxy?.$modal.msgError('获取开户复审列表失败');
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

/** 查看图片 */
const handleViewImage = (imageUrl: string) => {
  currentImageUrl.value = imageUrl;
  imageDialogVisible.value = true;
};

/** 查看用户协议 */
const previewContract = async (item) => {
  if (!item.contractNo) {
    proxy?.$modal.msgWarning('暂无合同信息');
    return;
  }
  const res = await queryContracts(item.contractNo || '');
  console.log('合同详情返回-', res.data);
  const previewUrl = res.data.data?.previewUrl ?? '';
  window.open(previewUrl, '_blank');
};
/** 查看详情 */
const handleView = async (row: AccountRecheckVO) => {
  dialog.value.visible = true;
  dialog.value.title = '开户复审详情';
  form.value = { ...row };
};

/** 处理审核 */
const handleAudit = (row: AccountRecheckVO, status: string) => {
  auditForm.value.id = String(row.id);
  auditForm.value.status = status;
  auditDialog.value.visible = true;
};

/** 通过审核 */
const handleApprove = (row: AccountRecheckVO) => {
  handleAudit(row, '1');
};

/** 拒绝审核 */
const handleReject = (row: AccountRecheckVO) => {
  handleAudit(row, '2');
};

/** 批量通过 */
const handleBatchApprove = () => {
  if (ids.value.length === 0) {
    proxy?.$modal.msgWarning('请至少选择一条数据');
    return;
  }
  handleBatchAudit('1');
};

/** 批量拒绝 */
const handleBatchReject = () => {
  if (ids.value.length === 0) {
    proxy?.$modal.msgWarning('请至少选择一条数据');
    return;
  }
  handleBatchAudit('2');
};

/** 批量审核处理 */
const handleBatchAudit = (status: string) => {
  auditForm.value.id = ids.value.join(',');
  auditForm.value.status = status;
  auditDialog.value.visible = true;
};

/** 提交审核 */
const submitAudit = () => {
  auditFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await auditAccountInitialReview(auditForm.value);
        proxy?.$modal.msgSuccess('审核操作成功');
        auditDialog.value.visible = false;
        getList();
      } catch (error) {
        console.error(error);
      }
    }
  });
};

/** 取消审核 */
const cancelAudit = () => {
  auditDialog.value.visible = false;
  auditFormRef.value?.resetFields();
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
};

/** 表单重置 */
const resetForm = () => {
  form.value = { ...initFormData };
};

// 多选框选中数据
const handleSelectionChange = (selection: AccountRecheckVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 删除按钮操作 */
const handleDelete = async (row?: AccountRecheckVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除开户复审编号为"' + _ids + '"的数据项？');
  try {
    await deleteAccountInitialReview(_ids);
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
}

.el-form-item {
  margin-bottom: 18px;
}

.dialog-footer {
  text-align: right;
}
</style>
