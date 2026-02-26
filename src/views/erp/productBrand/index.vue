<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="品牌名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入品牌名称" clearable @keyup.enter="handleQuery" />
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
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="productBrandList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品名称" align="center" prop="name" />
        <el-table-column label="商品编号" align="center" prop="code" />
        <el-table-column label="品牌ID" align="center" prop="brandId" />
        <el-table-column label="分类ID" align="center" prop="categoryId" />
        <el-table-column label="创建人" align="center" prop="createBy" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
        <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改商品品牌对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="productBrandFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入商品编号" />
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

<script setup name="ProductBrand" lang="ts">
import {
  mockGetProductBrandList as getProductBrandList,
  addProductBrand,
  updateProductBrand,
  delProductBrand,
  getBrandOptions,
  getCategoryOptions
} from '@/api/erp/productBrand/index';
import { ProductBrandForm, ProductBrandQuery, ProductBrandVO } from '@/api/erp/productBrand/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const productBrandList = ref<ProductBrandVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 下拉选项数据
const brandOptions = ref<{ value: number; label: string }[]>([]);
const categoryOptions = ref<{ value: number; label: string }[]>([]);

const queryFormRef = ref<ElFormInstance>();
const productBrandFormRef = ref<ElFormInstance>();

const initFormData: ProductBrandForm = {
  name: '',
  code: ''
};

const data = reactive<PageData<ProductBrandForm, ProductBrandQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    name: ''
  },
  rules: {
    name: [{ required: true, message: '商品名称不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '商品编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: ''
});

/** 查询商品品牌列表 */
const getList = async () => {
  loading.value = true;
  const res: any = await getProductBrandList(queryParams.value);
  productBrandList.value = res.data;
  total.value = res.total;
  loading.value = false;
};

/** 获取下拉选项数据 */
const getSelectOptions = async () => {
  const brandRes: any = await getBrandOptions();
  brandOptions.value = brandRes.data;

  const categoryRes: any = await getCategoryOptions();
  categoryOptions.value = categoryRes.data;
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
const handleSelectionChange = (selection: ProductBrandVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.visible = true;
  dialog.value.title = '添加商品品牌';
  form.value = { ...initFormData };
};

/** 修改按钮操作 */
const handleUpdate = (row: ProductBrandVO) => {
  dialog.value.visible = true;
  dialog.value.title = '修改商品品牌';
  form.value = { ...row } as ProductBrandForm;
};

/** 提交表单 */
const submitForm = () => {
  productBrandFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateProductBrand(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addProductBrand(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.value.visible = false;
      getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ProductBrandVO) => {
  const _ids = row ? row.id : ids.value;
  await proxy?.$modal.confirm('是否确认删除商品品牌编号为"' + _ids + '"的数据项？');
  await delProductBrand(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  productBrandFormRef.value?.resetFields();
};

onMounted(() => {
  getList();
  getSelectOptions();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
</style>
