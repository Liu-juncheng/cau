<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入名称" clearable @keyup.enter="handleQuery" />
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
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="categoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="名称" align="center" prop="name" />
        <el-table-column label="编码" align="center" prop="code" />
        <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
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
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="50%" append-to-body>
      <el-form ref="categoryFormRef" :model="form" :rules="rules" label-width="auto">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="编码" prop="code">
              <el-input v-model="form.code" placeholder="请输入编码" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入备注" />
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

<script setup name="CommodityCategory" lang="ts">
import { getCategory, updateCategory, deleteCategory } from '@/api/erp/commodityCategroy/index';
import { CommodityCategoryQuery, CommodityCategoryVO, CommodityCategoryForm } from '@/api/erp/commodityCategroy/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const categoryList = ref<CommodityCategoryVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const categoryFormRef = ref<ElFormInstance>();

const initQueryParams: CommodityCategoryQuery = {
  pageNum: 1,
  pageSize: 30,
  name: ''
};

const initFormData: CommodityCategoryForm = {
  name: '',
  code: '',
  remark: ''
};

const data = reactive<PageData<CommodityCategoryForm, CommodityCategoryQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    name: [{ required: true, message: '名称不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: ''
});

/** 查询商品分类列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getCategory(queryParams.value);
    categoryList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取商品分类列表失败:', error);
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

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.title = '添加商品分类';
  dialog.value.visible = true;
  form.value = { ...initFormData };
};

/** 修改按钮操作 */
const handleUpdate = (row: CommodityCategoryVO) => {
  //   getCommodityCategory(row.id).then((response) => {
  //     dialog.value.title = '修改商品分类';
  //     dialog.value.visible = true;
  //     form.value = { ...response.data } as CommodityCategoryForm;
  //   });
};

/** 提交表单 */
const submitForm = () => {
  categoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (form.value.id) {
          await updateCategory(form.value);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await createCategory(form.value);
          proxy?.$modal.msgSuccess('新增成功');
        }
        dialog.value.visible = false;
        getList();
      } catch (error) {
        console.error('保存失败:', error);
      }
    }
  });
};

/** 删除按钮操作 */
const handleDelete = (row: CommodityCategoryVO) => {
  proxy?.$modal
    .confirm(`是否确认删除名称为"${row.name}"的数据项?`)
    .then(() => {
      return deleteCategory(row.id);
    })
    .then(() => {
      getList();
      proxy?.$modal.msgSuccess('删除成功');
    })
    .catch(() => {});
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: CommodityCategoryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

onMounted(() => {
  getList();
});
</script>
