<template>
  <div class="view-content">
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="hotlineList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="名称" align="center" prop="title" />
        <el-table-column label="电话" align="center" prop="phone" />
        <el-table-column label="创建人" align="center" prop="createBy" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改热线电话对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="50%" append-to-body>
      <el-form ref="hotlineFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称" prop="title">
              <el-input v-model="form.title" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入电话" />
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

<script setup name="Hotline" lang="ts">
import { getHotlineList, getHotlineDetail, addHotline, updateHotline, delHotline } from '@/api/system/hotline/index';
import { hotlineVO, hotlineQuery, hotlineForm } from '@/api/system/hotline/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const hotlineList = ref<hotlineVO[]>([]);
const loading = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const hotlineFormRef = ref<ElFormInstance>();

const initQueryParams: hotlineQuery = {
  pageNum: 1,
  pageSize: 30
};

const initFormData: hotlineForm = {
  title: '',
  phone: ''
};

const data = reactive<PageData<hotlineForm, hotlineQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    title: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
    phone: [{ required: true, message: '电话不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: ''
});

/** 查询热线电话列表 */
const getList = async () => {
  loading.value = true;
  try {
    // 模拟数据
    const mockData: hotlineVO[] = [
      {
        id: '1',
        name: '客服热线',
        phone: '400-888-8888',
        createBy: '管理员',
        createTime: '2023-01-15 09:30:00'
      },
      {
        id: '2',
        name: '技术支持',
        phone: '400-666-6666',
        createBy: '管理员',
        createTime: '2023-02-20 14:20:00'
      },
      {
        id: '3',
        name: '售后服务',
        phone: '400-999-9999',
        createBy: '管理员',
        createTime: '2023-03-10 11:45:00'
      }
    ];

    const res = await getHotlineList(queryParams.value);
    hotlineList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取热线电话列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.title = '添加热线电话';
  dialog.value.visible = true;
  resetForm();
};

/** 修改按钮操作 */
const handleUpdate = (row: hotlineVO) => {
  getHotlineDetail(row.id).then((response) => {
    form.value = response.data;
    dialog.value.title = '修改热线电话';
    dialog.value.visible = true;
  });
};

/** 提交表单 */
const submitForm = () => {
  hotlineFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (form.value.id) {
          await updateHotline(form.value);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await addHotline(form.value);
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
const handleDelete = (row?: hotlineVO) => {
  const deleteIds = row ? [row.id] : ids.value;
  proxy?.$modal
    .confirm('是否确认删除选中的数据项?')
    .then(() => {
      return delHotline(deleteIds);
    })
    .then(() => {
      getList();
      proxy?.$modal.msgSuccess('删除成功');
    })
    .catch(() => {});
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: hotlineVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 重置表单 */
const resetForm = () => {
  form.value = { ...initFormData };
  hotlineFormRef.value?.clearValidate();
};

onMounted(() => {
  getList();
});
</script>
