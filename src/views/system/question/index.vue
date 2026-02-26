<template>
  <div class="view-content">
    <el-card shadow="never" >
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <right-toolbar @query-table="getList" :search="false"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="questionList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="题干" align="center" prop="title" show-overflow-tooltip />
        <el-table-column label="题型" align="center" prop="questionType" width="100">
          <template #default="scope">
            {{ scope.row.questionType === 1 ? '单选' : scope.row.questionType === 2 ? '多选' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="发布时间" align="center" prop="publishTime" width="180" />
        <el-table-column label="创建人" align="center" prop="createByName" width="180" />
        <el-table-column label="状态" align="center" prop="status" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="200" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-button link type="primary" @click="handleDetail(scope.row)">详情</el-button>
            </el-tooltip>
            <el-tooltip content="编辑" placement="top"  v-if="scope.row.status === 0">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top"  v-if="scope.row.status === 0">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改安全问答对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body @close="handleDialogClose">
      <el-form ref="questionFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item label="题干" prop="title">
          <el-input v-model="form.title" placeholder="请输入题干" type="textarea" :rows="3" :disabled="dialog.isDetail" />
        </el-form-item>
        <el-form-item label="图片" prop="imageUrl">
          <image-upload v-model="form.imageUrl" :isShowTip="false" :limit="1" />
        </el-form-item>
        <el-form-item label="答案选项" prop="options">
          <div style="width: 100%">
            <el-table style="height: 100vh" border :data="form.options" max-height="300">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column label="选项文本" align="center" min-width="200">
                <template #default="scope">
                  <el-input v-model="scope.row.optionText" placeholder="请输入选项文本" :disabled="dialog.isDetail" />
                </template>
              </el-table-column>
              <el-table-column label="设为正确答案" align="center" width="120">
                <template #default="scope">
                  <el-checkbox v-model="scope.row.correct" :disabled="dialog.isDetail" />
                </template>
              </el-table-column>
              <el-table-column v-if="!dialog.isDetail" label="操作" align="center" width="80">
                <template #default="scope">
                  <el-button link type="danger" @click="handleDeleteOption(scope.$index)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-button v-if="!dialog.isDetail" type="primary" icon="Plus" @click="handleAddOption" style="margin-top: 16px; width: 100%">
              新增选项
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">{{ dialog.isDetail ? '关 闭' : '取 消' }}</el-button>
          <el-button v-if="!dialog.isDetail" type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Question" lang="ts">
import { getQuestionList, getQuestionDetail, addQuestion, updateQuestion, delQuestion, updateQuestionStatus } from '@/api/system/question/index';
import { BizSafeQuestionVo, questionQuery, BizSafeQuestionForm, BizSafeQuestionOptionVo } from '@/api/system/question/types';
import { ElMessage, ElMessageBox } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const questionList = ref<BizSafeQuestionVo[]>([]);
const loading = ref(false);
const ids = ref<number[]>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const questionFormRef = ref<ElFormInstance>();

const initQueryParams: questionQuery = {
  pageNum: 1,
  pageSize: 30
};

const initFormData: BizSafeQuestionForm = {
  title: '',
  questionType: 1,
  imageUrl: '',
  status: 1,
  remark: '',
  publishTime: '',
  options: []
};

// 自定义验证规则：至少两个选项
const validateOptions = (rule: any, value: BizSafeQuestionOptionVo[], callback: any) => {
  if (!value || value.length < 2) {
    callback(new Error('请设置至少两个答案选项'));
  } else {
    const hasCorrect = value.some((option) => option.correct);
    if (!hasCorrect) {
      callback(new Error('请设置至少一个正确答案'));
    } else {
      callback();
    }
  }
};

const data = reactive<PageData<BizSafeQuestionForm, questionQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    title: [{ required: true, message: '题干不能为空', trigger: 'blur' }],
    options: [{ required: true, validator: validateOptions, trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: '',
  isDetail: false
});

/** 查询安全问答列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getQuestionList(queryParams.value);
    questionList.value = res.rows || [];
    total.value = res.total;
  } catch (error) {
    console.error('获取安全问答列表失败:', error);
    ElMessage.error('获取列表失败');
  } finally {
    loading.value = false;
  }
};

/** 新增按钮操作 */
const handleAdd = () => {
  resetForm();
  dialog.value = {
    title: '添加安全问答',
    visible: true,
    isDetail: false
  };
};

/** 详情按钮操作 */
const handleDetail = async (row: BizSafeQuestionVo) => {
  try {
    const response = await getQuestionDetail(row.id!);
    form.value = response.data;
    if (!form.value.options) {
      form.value.options = [];
    }
    dialog.value = {
      title: '安全问答详情',
      visible: true,
      isDetail: true
    };
  } catch (error) {
    console.error('获取详情失败:', error);
    ElMessage.error('获取详情失败');
  }
};

/** 修改按钮操作 */
const handleUpdate = async (row: BizSafeQuestionVo) => {
  try {
    const response = await getQuestionDetail(row.id!);
    form.value = response.data;
    if (!form.value.options) {
      form.value.options = [];
    }
    dialog.value = {
      title: '修改安全问答',
      visible: true,
      isDetail: false
    };
  } catch (error) {
    console.error('获取详情失败:', error);
    ElMessage.error('获取详情失败');
  }
};

/** 新增选项 */
const handleAddOption = () => {
  if (!form.value.options) {
    form.value.options = [];
  }
  form.value.options.push({
    optionText: '',
    correct: false,
    sortOrder: form.value.options.length + 1
  });
};

/** 删除选项 */
const handleDeleteOption = (index: number) => {
  form.value.options?.splice(index, 1);
  // 重新排序
  form.value.options?.forEach((option, idx) => {
    option.sortOrder = idx + 1;
  });
};

/** 提交表单 */
const submitForm = () => {
  questionFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        // 根据正确答案数量自动判断题型
        const correctCount = form.value.options?.filter((option) => option.correct).length || 0;
        form.value.questionType = correctCount > 1 ? 2 : 1;

        if (form.value.id) {
          await updateQuestion(form.value);
          ElMessage.success('修改成功');
        } else {
          await addQuestion(form.value);
          ElMessage.success('新增成功');
        }
        dialog.value.visible = false;
        getList();
      } catch (error) {
        console.error('操作失败:', error);
        ElMessage.error('操作失败');
      }
    }
  });
};

/** 删除按钮操作 */
const handleDelete = (row?: BizSafeQuestionVo) => {
  const deleteIds = row?.id ? [row.id] : ids.value;
  ElMessageBox.confirm('是否确认删除选中的数据项?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      await delQuestion(deleteIds);
      ElMessage.success('删除成功');
      getList();
    })
    .catch(() => {});
};

/** 状态修改 */
const handleStatusChange = (row: BizSafeQuestionVo) => {
  const text = row.status === 1 ? '启用' : '停用';
  ElMessageBox.confirm(`确认要${text}该安全问答吗?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      await updateQuestionStatus(row.id!, row.status!);
      ElMessage.success(`${text}成功`);
    })
    .catch(() => {
      row.status = row.status === 1 ? 0 : 1;
    });
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: BizSafeQuestionVo[]) => {
  ids.value = selection.map((item) => item.id!);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 对话框关闭回调 */
const handleDialogClose = () => {
  resetForm();
};

/** 重置表单 */
const resetForm = () => {
  form.value = { ...initFormData, options: [] };
  questionFormRef.value?.clearValidate();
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
