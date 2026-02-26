<template>
  <div :class="['view-content', { 'no-padding': isIndexComponent }]">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户姓名" prop="customerName">
              <el-input v-model="queryParams.customerName" placeholder="请输入客户姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="customerMobile">
              <el-input v-model="queryParams.customerMobile" placeholder="请输入客户电话" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="身份证号" prop="idCardNo">
              <el-input v-model="queryParams.idCardNo" placeholder="请输入身份证号" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="开票类型" prop="titleType">
              <el-select v-model="queryParams.titleType" placeholder="请选择开票类型" clearable>
                <el-option v-for="item in titleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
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

      <el-table style="height: 100vh" v-loading="loading" border :data="invoiceList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="姓名" align="center" prop="customerName" />
        <el-table-column label="手机号" align="center" prop="customerMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" show-overflow-tooltip />
        <el-table-column label="开票类型" align="center" prop="titleType">
          <template #default="scope">
            <span v-if="scope.row.titleType === 1">个人</span>
            <span v-else-if="scope.row.titleType === 2">企业</span>
            <span v-else>{{ scope.row.titleType }}</span>
          </template>
        </el-table-column>
        <el-table-column label="发票金额" align="center" prop="invoiceAmount" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <el-tag v-if="scope.row.status === true" type="success">已开票</el-tag>
            <el-tag v-else type="info">待开票</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="发票编号" align="center" prop="invoiceCode" />
        <el-table-column label="操作" align="center" fixed="right" width="220" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="上传发票" placement="top" v-if="!scope.row.status">
              <el-button link type="primary" @click="handleUpdate(scope.row)">上传发票</el-button>
            </el-tooltip>
            <!-- <el-tooltip content="编辑" placement="top" v-if="!scope.row.status">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip> -->
            <el-tooltip content="详情" placement="top">
              <el-button link type="primary" @click="handleDetail(scope.row)">详情</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 开票完成/修改对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body>
      <el-form ref="invoiceFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名">
              <el-input v-model="form.customerName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户电话">
              <el-input v-model="form.customerMobile" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCardNo">
              <el-input v-model="form.idCardNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开票类型">
              <el-tag size="large">{{ form.titleTypeText }}</el-tag>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票抬头" prop="title">
              <el-input v-model="form.title" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="税号">
              <el-input v-model="form.taxNo" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票编号" prop="invoiceCode">
              <el-input v-model="form.invoiceCode" placeholder="请输入发票号码" :disabled="dialog.isView" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="发票金额" prop="invoiceAmount">
              <el-input-number
                v-model="form.invoiceAmount"
                :precision="2"
                :step="0.1"
                :min="0"
                style="width: 100%"
                placeholder="请输入发票金额"
                :disabled="dialog.isView"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上传发票" prop="invoicePath">
              <el-upload
                v-if="!dialog.isView"
                class="invoice-uploader"
                :action="uploadUrl"
                :headers="headers"
                :show-file-list="false"
                :on-success="handleUploadSuccess"
                :on-error="handleUploadError"
                :before-upload="beforeUpload"
                accept=".pdf,.jpg,.png,.jpeg"
              >
                <el-button type="primary" style="width: 100%">点击上传</el-button>
                <template #tip>
                  <div class="el-upload__tip">只能上传jpg/png/pdf文件，且不超过5MB</div>
                </template>
              </el-upload>

              <div v-if="form.invoicePath" class="mt-2">
                <el-link type="primary" :href="form.invoicePath" target="_blank">
                  {{ getFileName(form.invoicePath) }}
                </el-link>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取 消</el-button>
          <el-button v-if="!dialog.isView" type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InvoiceManage" lang="ts">
import { getInvoiceList, getInvoiceDetail, updateInvoice, delInvoice } from '@/api/infoManage/invoiceManage/index';
import { invoiceVO, invoiceQuery, invoiceForm } from '@/api/infoManage/invoiceManage/types';
import { globalHeaders } from '@/utils/request';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();

const invoiceList = ref<invoiceVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const dateRange = ref<[string, string]>(['', '']);

const queryFormRef = ref<ElFormInstance>();
const invoiceFormRef = ref<ElFormInstance>();

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

// 上传配置
const baseUrl = import.meta.env.VITE_APP_BASE_API;
const uploadUrl = ref(baseUrl + '/resource/oss/upload');
const headers = ref(globalHeaders());

// 状态选项
const statusOptions = ref<{ value: boolean; label: string }[]>([
  { value: false, label: '待开票' },
  { value: true, label: '已开票' }
]);

// 开票类型选项
const titleTypeOptions = ref<{ value: number; label: string }[]>([
  { value: 1, label: '个人' },
  { value: 2, label: '企业' }
]);

const initQueryParams: invoiceQuery = {
  pageNum: 1,
  pageSize: 30,
  customerName: '',
  customerMobile: '',
  idCardNo: '',
  status: undefined,
  invoiceCode: '',
  bizType: undefined,
  titleType: undefined,
  title: undefined,
  startTime: undefined,
  endTime: undefined
};

const initFormData: invoiceForm & { customerName?: string; customerMobile?: string; bizType?: number } = {
  id: undefined,
  customerName: '',
  customerMobile: '',
  titleType: undefined,
  titleTypeText: '',
  bizType: undefined,
  invoicePath: '',
  invoiceCode: '',
  invoiceAmount: 0,
  idCardNo: '',
  remark: '',
  idCard: ''
};

const data = reactive<PageData<invoiceForm, invoiceQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    invoiceCode: [{ required: true, message: '发票号码不能为空', trigger: 'blur' }],
    invoiceAmount: [{ required: true, message: '发票金额不能为空', trigger: 'blur' }],
    invoicePath: [{ required: true, message: '请上传发票文件', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  visible: false,
  title: '',
  isView: false
});

/** 查询发票列表 */
const getList = async () => {
  loading.value = true;
  queryParams.value.startTime = dateRange.value[0];
  queryParams.value.endTime = dateRange.value[1];
  try {
    const response = await getInvoiceList(queryParams.value);
    invoiceList.value = response.rows;
    total.value = response.total;
  } catch (error) {
    console.error('获取发票列表失败:', error);
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.componentData,
  async (newVal) => {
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
  dateRange.value = ['', ''];
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 修改/开票完成按钮操作 */
const handleUpdate = (row: invoiceVO) => {
  resetForm();
  const id = row.id;
  getInvoiceDetail(id).then((res) => {
    // 填充表单
    const data = res.data;
    console.log('data数据---', data);
    form.value = { ...res.data, invoiceAmount: Number(res.data.invoiceAmount) };
    dialog.value.title = row.status ? '修改发票' : '上传发票';
    dialog.value.isView = false;
    dialog.value.visible = true;
  });
};

/** 详情按钮操作 */
const handleDetail = (row: invoiceVO) => {
  resetForm();
  const id = row.id;
  getInvoiceDetail(id).then((res) => {
    // 填充表单
    form.value = {
      ...res.data,
      invoiceAmount: Number(res.data.invoiceAmount)
    };
    dialog.value.title = '发票详情';
    dialog.value.isView = true;
    dialog.value.visible = true;
  });
};

/** 提交表单 */
const submitForm = () => {
  invoiceFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await updateInvoice(form.value);
        proxy?.$modal.msgSuccess('操作成功');
        dialog.value.visible = false;
        getList();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: invoiceVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 重置表单 */
const resetForm = () => {
  form.value = { ...initFormData };
  invoiceFormRef.value?.clearValidate();
};

/** 文件上传成功处理 */
const handleUploadSuccess = (res: any) => {
  if (res.code === 200) {
    form.value.invoicePath = res.data.url;
    proxy?.$modal.msgSuccess('上传成功');
  } else {
    proxy?.$modal.msgError(res.msg);
  }
};

/** 文件上传失败处理 */
const handleUploadError = () => {
  proxy?.$modal.msgError('上传文件失败');
};

/** 上传前检查 */
const beforeUpload = (file: any) => {
  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isLt5M) {
    proxy?.$modal.msgError('上传文件大小不能超过 5MB!');
  }
  return isLt5M;
};

/** 获取文件名 */
const getFileName = (path: string) => {
  if (!path) return '';
  return path.substring(path.lastIndexOf('/') + 1);
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

onMounted(() => {
  if (route.query.status !== undefined && route.query.status !== null) {
    queryParams.value.status = route.query.status === 'true' || route.query.status === '1';
  }
  getList();
});
</script>

<style scoped>
.view-content {
  padding: 16px;
  background: #f7f7f7;
}

.no-padding {
  padding: 0;
}

.invoice-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.invoice-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}
</style>
