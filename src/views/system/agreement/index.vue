<template>
  <div class="view-content">
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <right-toolbar :search="false" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="agreementList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="签署人姓名" align="center" prop="signerName" />
        <el-table-column label="签署人手机号" align="center" prop="signerMobile" />
        <el-table-column label="签署时间" align="center" prop="signTime" />
        <el-table-column label="签署状态" align="center" prop="signStatus">
          <template #default="scope">
            <el-tag v-if="scope.row.signStatus === 0" type="info">待发起</el-tag>
            <el-tag v-else-if="scope.row.signStatus === 1" type="warning">进行中</el-tag>
            <el-tag v-else-if="scope.row.signStatus === 2" type="success">已完成</el-tag>
            <el-tag v-else-if="scope.row.signStatus === 3" type="danger">失败</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
            <el-tooltip v-if="scope.row.signFileUrl" content="下载" placement="top">
              <el-button link type="primary" @click="handleDownload(scope.row)">下载</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改协议文档对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="600px" append-to-body>
      <el-form ref="agreementFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="标题" prop="title">
              <el-input v-model="form.title" placeholder="请输入标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="协议文件" prop="signFileUrl">
              <el-upload class="agreement-uploader" action="#" :auto-upload="false" :show-file-list="true" :on-change="handleFileChange">
                <el-button type="primary">选择文件</el-button>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="合同文本" prop="content">
              <editor v-model="form.content" :min-height="192" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Agreement" lang="ts">
import { getAgreementList, getAgreementDetail, addAgreement, updateAgreement, delAgreement } from '@/api/system/agreement/index';
import { agreementVO, agreementQuery, agreementForm } from '@/api/system/agreement/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const agreementList = ref<agreementVO[]>([]);
const loading = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const agreementFormRef = ref<ElFormInstance>();

const initQueryParams: agreementQuery = {
  pageNum: 1,
  pageSize: 20
};

const initFormData: agreementForm = {
  customerId: '',
  edocId: '',
  signerName: '',
  signerMobile: '',
  remark: ''
};

const data = reactive<PageData<agreementForm, agreementQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    customerId: [{ required: true, message: '客户ID不能为空', trigger: 'blur' }],
    edocId: [{ required: true, message: '电子文档ID不能为空', trigger: 'blur' }],
    signerName: [{ required: true, message: '签署人姓名不能为空', trigger: 'blur' }],
    signerMobile: [
      { required: true, message: '签署人手机号不能为空', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: ''
});

/** 查询协议文档列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getAgreementList(queryParams.value);
    agreementList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取协议文档列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/** 新增按钮操作 */
const handleAdd = () => {
  resetForm();
  dialog.value.title = '添加电子协议';
  dialog.value.visible = true;
};

/** 修改按钮操作 */
const handleUpdate = (row: agreementVO) => {
  resetForm();
  getAgreementDetail(row.id).then((response) => {
    form.value = response.data;
    dialog.value.title = '修改电子协议';
    dialog.value.visible = true;
  });
};

/** 提交表单 */
const submitForm = () => {
  agreementFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (form.value.id) {
          await updateAgreement(form.value);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await addAgreement(form.value);
          proxy?.$modal.msgSuccess('新增成功');
        }
        dialog.value.visible = false;
        getList();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};

/** 删除按钮操作 */
const handleDelete = (row?: agreementVO) => {
  const deleteIds = row ? [row.id] : ids.value;
  proxy?.$modal
    .confirm('是否确认删除选中的数据项?')
    .then(() => {
      return delAgreement(deleteIds);
    })
    .then(() => {
      getList();
      proxy?.$modal.msgSuccess('删除成功');
    })
    .catch(() => {});
};

/** 下载按钮操作 */
const handleDownload = (row: agreementVO) => {
  if (row.signFileUrl) {
    window.open(row.signFileUrl);
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: agreementVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 重置表单 */
const resetForm = () => {
  form.value = { ...initFormData };
  agreementFormRef.value?.resetFields();
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.mb8 {
  margin-bottom: 8px;
}
</style>
