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

      <el-table style="height: 100vh" v-loading="loading" border :data="productSupplierList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="名称" align="center" prop="name" />
        <el-table-column label="编号" align="center" prop="code" />
        <el-table-column label="简称" align="center" prop="abbreviation" />
        <el-table-column label="联系店主" align="center" prop="tel" />
        <el-table-column label="联系人" align="center" prop="contact" />
        <el-table-column label="邮箱" align="center" prop="email" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="50%" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="auto">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编号" prop="code">
              <el-input v-model="form.code" placeholder="请输入编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="简称" prop="abbreviation">
              <el-input v-model="form.abbreviation" placeholder="请输入简称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系店主" prop="tel">
              <el-input v-model="form.tel" placeholder="请输入联系店主" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="form.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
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

<script setup name="ProductSupplier" lang="ts">
import {
  getProductSupplierList,
  addProductSupplier,
  updateProductSupplier,
  deleteProductSupplier,
  getProductSupplierDetail
} from '@/api/erp/productSupplier/index';
import { ProductSupplierVO, ProductSupplierQuery, ProductSupplierForm } from '@/api/erp/productSupplier/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const productSupplierList = ref<ProductSupplierVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const initQueryParams: ProductSupplierQuery = {
  pageNum: 1,
  pageSize: 30,
  name: ''
};

const initFormData: ProductSupplierForm = {
  id: undefined,
  name: '',
  code: '',
  abbreviation: '',
  tel: '',
  contact: '',
  email: ''
};

const data = reactive<PageData<ProductSupplierForm, ProductSupplierQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  visible: false,
  title: '',
  loading: false
});

/** 查询商品供应商列表 */
const getList = async () => {
  loading.value = true;
  try {
    loading.value = true;
    const params = { ...queryParams.value };
    const res = await getProductSupplierList(params);
    productSupplierList.value = res.rows || [];
    total.value = res.total;
    loading.value = false;
  } catch (error) {
    console.error('获取商品供应商列表失败:', error);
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

/** 多选框选中数据 */
const handleSelectionChange = (selection: ProductSupplierVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.title = '添加商品供应商';
  dialog.value.visible = true;
  form.value = { ...initFormData };
};

/** 修改按钮操作 */
const handleUpdate = (row: ProductSupplierVO) => {
  dialog.value.title = '修改商品供应商';
  dialog.value.visible = true;

  // 模拟获取详情
  const mockDetail: ProductSupplierForm = {
    id: row.id,
    name: row.name,
    code: row.code,
    abbreviation: row.abbreviation,
    tel: row.tel,
    contact: row.contact,
    email: row.email
  };

  form.value = { ...mockDetail };
};

/** 提交表单 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      dialog.value.visible = false;
      proxy?.$modal.msgSuccess('操作成功');
      getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: ProductSupplierVO) => {
  const _ids = row.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除商品供应商编号为"' + _ids + '"的数据项？');
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  formRef.value?.resetFields();
};

onMounted(() => {
  getList();
});
</script>
