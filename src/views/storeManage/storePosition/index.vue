<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never" >
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate">编辑</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="positionList" show-overflow-tooltip @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="名称" align="center" prop="name" />
        <el-table-column label="编号" align="center" prop="code" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入编号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="StorePosition" lang="ts">
import {
  getPositionList,
  getPositionDetail,
  addPosition,
  updatePosition,
  delPosition,
  getPositionOptions
} from '@/api/storeManage/storePosition/index';
import { PositionForm, PositionQuery, PositionVO } from '@/api/storeManage/storePosition/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const positionList = ref<PositionVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 下拉选项数据
const positionOptions = ref<{ value: string; label: string }[]>([]);

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const initFormData: PositionForm = {
  name: '',
  code: ''
};

const data = reactive<PageData<PositionForm, PositionQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    name: '',
    code: ''
  },
  rules: {
    name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 弹窗相关
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

/** 查询仓位列表 */
const getList = async () => {
  loading.value = true;
  //   const res = await getPositionList(queryParams.value);
  //   positionList.value = res.rows || [];
  //   total.value = res.total || 0;
  // 模拟数据
  const mockData: PositionVO[] = [
    { id: 1, name: '一号仓', code: 'CK001', createTime: '', updateTime: '', createBy: '', updateBy: '' },
    { id: 2, name: '二号仓', code: 'CK002', createTime: '', updateTime: '', createBy: '', updateBy: '' },
    { id: 3, name: '三号仓', code: 'CK003', createTime: '', updateTime: '', createBy: '', updateBy: '' },
    { id: 4, name: '四号仓', code: 'CK004', createTime: '', updateTime: '', createBy: '', updateBy: '' },
    { id: 5, name: '五号仓', code: 'CK005', createTime: '', updateTime: '', createBy: '', updateBy: '' }
  ];

  positionList.value = mockData;
  loading.value = false;
};

/** 获取下拉选项数据 */
const getSelectOptions = async () => {
  const positionRes = await getPositionOptions();
  positionOptions.value = positionRes.data;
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
const handleSelectionChange = (selection: PositionVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.visible = true;
  dialog.title = '添加仓位';
  formRef.value?.resetFields();
};

/** 编辑按钮操作 */
const handleUpdate = (row?: PositionVO) => {
  const id = row?.id || ids.value[0];
  getPositionDetail(id).then((response: any) => {
    dialog.visible = true;
    dialog.title = '修改仓位';
    form.value = response.data;
  });
};

/** 提交表单 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updatePosition(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addPosition(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      getList();
    }
  });
};

/** 取消按钮 */
const cancel = () => {
  dialog.visible = false;
  formRef.value?.resetFields();
};

/** 删除按钮操作 */
const handleDelete = (row?: PositionVO) => {
  const deleteIds = row?.id || ids.value;
  proxy?.$modal
    .confirm('是否确认删除仓位编号为"' + deleteIds + '"的数据项？')
    .then(() => {
      return delPosition(deleteIds);
    })
    .then(() => {
      getList();
      proxy?.$modal.msgSuccess('删除成功');
    })
    .catch(() => {});
};

onMounted(() => {
  getList();
  getSelectOptions();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
}
</style>
