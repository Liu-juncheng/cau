<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="产品编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入产品编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="产品名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入产品名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option label="正常" value="1" />
                <el-option label="停用" value="0" />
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

    <div class="flex flex-justify-between">
      <div class="view-left mr-[16px]">
        <customTreeCrud @node-click="handleDeptClick"></customTreeCrud>
      </div>
      <div class="flex-1 overflow-auto">
        <el-card shadow="never">
          <template #header>
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
              </el-col>
              <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
            </el-row>
          </template>

          <el-table
            style="height: 100vh"
            v-loading="loading"
            border
            show-overflow-tooltip
            :data="productList"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="产品编号" align="center" prop="code" />
            <el-table-column label="分类名称" align="center" prop="categoryName" />
            <el-table-column label="产品名称" align="center" prop="name" />
            <el-table-column label="助记码" align="center" prop="mnemonicCode" />
            <el-table-column label="状态" align="center" prop="status">
              <template #default="{ row }">
                <el-switch v-model="row.status" disabled :active-value="true" :inactive-value="false" />
              </template>
            </el-table-column>
            <el-table-column label="备注" align="center" prop="introduction" />
            <!-- <el-table-column label="商品图片" align="center" prop="image">
              <template #default="scope">
                <ImagePreview v-if="scope.row.image" :src="scope.row.image" width="50px" height="50px" />
              </template>
            </el-table-column> -->

            <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-tooltip content="修改" placement="top">
                  <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
                </el-tooltip>
                <el-tooltip content="删除" placement="top">
                  <el-button link type="primary" @click="handleDelete(scope.row)">删除</el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="getList"
          />
        </el-card>
      </div>

      <!-- 添加或修改产品对话框 -->
      <el-dialog :title="dialog.title" v-model="dialog.visible" width="55%" append-to-body>
        <el-form ref="productFormRef" :model="form" :rules="rules" label-width="auto" v-loading="dialog.loading">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="产品名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入产品名称" maxlength="40" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="产品类型" prop="categoryId">
                <el-tree-select
                  ref="treeRef"
                  v-model="form.categoryId"
                  node-key="id"
                  :data="treeOptions"
                  :props="defaultProps"
                  :expand-on-click-node="false"
                  highlight-current
                  default-expand-all
                  @node-click="onNodeClick"
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="产品编号" prop="code">
                <el-input v-model="form.code" placeholder="请输入产品编号" maxlength="40" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="助记码" prop="mnemonicCode">
                <el-input v-model="form.mnemonicCode" placeholder="请输入" maxlength="40" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="备注" prop="introduction">
                <el-input v-model="form.introduction" type="textarea" placeholder="请输入备注" maxlength="40" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-switch v-model="form.status" :active-value="true" :inactive-value="false" />
              </el-form-item>
            </el-col>
          </el-row>

          <SplitTitle title="规格型号" class="mb-[16px]" showRight :fontBold="false">
            <template #right>
              <el-button type="primary" v-if="dialog.type !== 'detail' && categoryNode?.type === 2" icon="Plus" @click="handleAddSpec"
                >新增规格型号</el-button
              ></template
            >
          </SplitTitle>

          <el-table :data="form.specs || []" border>
            <el-table-column label="规格型号" align="center">
              <template #default="scope">
                <el-input v-model="scope.row.name" placeholder="请输入规格型号" v-if="categoryNode?.type === 2" />
                <span v-else>{{ scope.row.name }}</span>
              </template>
            </el-table-column>

            <el-table-column label="计量单位" align="center">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="请输入计量单位" />
              </template>
            </el-table-column>

            <el-table-column label="聚变型号" align="center">
              <template #default="scope">
                <el-input v-model="scope.row.juBian" placeholder="请输入聚变型号" v-if="categoryNode?.type === 2" />
                <span v-else>{{ scope.row.juBian }}</span>
              </template>
            </el-table-column>

            <el-table-column label="可用用途" align="center">
              <template #default="scope">
                <el-select v-model="scope.row.usageIds" placeholder="请选择" clearable multiple>
                  <el-option v-for="dict in gas_usage" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </template>
            </el-table-column>

            <el-table-column label="图片" align="center">
              <template #default="scope">
                <div class="upload-style">
                  <ImageUpload v-model="scope.row.image" :limit="1" :isShowTip="false" />
                </div>
              </template>
            </el-table-column>

            <el-table-column label="操作" align="center" width="100" v-if="categoryNode?.type === 4">
              <template #default="scope">
                <el-button link type="danger" @click="handleDeleteSpec(scope.$index)"> 删除 </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form>

        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="submitForm">确 定</el-button>
            <el-button @click="cancel">取 消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="Product" lang="ts">
import { getProductList, addProduct, getProductDetail, updateProduct, delProduct } from '@/api/storeManage/productManage/index';
import { ProductForm, ProductQuery, ProductVO, BizCommoditySpecBo } from '@/api/storeManage/productManage/types';
import ImageUpload from '@/components/ImageUpload/index.vue';
import ImagePreview from '@/components/ImagePreview/index.vue';
import { getCategory, categoryTree, addCategory, updateCategory, deleteCategory } from '@/api/erp/commodityCategroy/index';
import { CommodityCategoryQuery, CommodityCategoryVO, CommodityCategoryForm } from '@/api/erp/commodityCategroy/types';

import { updateProductSpecification, delProductSpecification, addProductSpecification } from '@/api/erp/productSpecification/index';
import { ProductSpecificationForm } from '@/api/erp/productSpecification/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const { order_goods_status, order_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'order_status', 'gas_usage'));

const productList = ref<ProductVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const currentNode = ref(null);
const categoryNode = ref(null);

const queryFormRef = ref<ElFormInstance>();
const productFormRef = ref<ElFormInstance>();

const defaultProps = {
  label: 'name',
  children: 'categories'
};

const treeOptions = ref<TreeNodeItem[]>([]);

const CATEGORY_TYPE_OPTIONS = [
  { label: '燃气瓶', value: 1 },
  { label: '配件', value: 2 },
  { label: '服务', value: 3 }
] as const;

const initFormData: ProductForm = {
  code: '',
  name: '',
  categoryId: '',
  introduction: '',
  status: true,
  specs: []
};

interface TreeNodeItem extends Omit<Partial<CommodityCategoryVO>, 'children'> {
  id: string | number;
  label: string;
  isTypeNode?: boolean;
  children?: TreeNodeItem[];
  raw?: CommodityCategoryVO;
}

const data = reactive<PageData<ProductForm, ProductQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    code: '',
    name: '',
    categoryType: '',
    categoryId: '',
    status: ''
  },
  rules: {
    name: [{ required: true, message: '产品名称不能为空', trigger: 'blur' }],
    categoryId: [{ required: true, message: '产品类型不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '产品编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  loading: false,
  title: ''
});

watch(
  () => categoryNode.value,
  (val) => {
    console.log('监听分类', val);
    form.value.specs = [];
    if (val) {
      switch (val.type) {
        //钢瓶类型
        case 1:
          form.value.specs = [
            {
              name: '进口15L',
              juBian: '15kg'
            },
            {
              name: '国产15L',
              juBian: '15kg'
            },
            {
              name: '进口50L',
              juBian: '50kg'
            },
            {
              name: '国产50L',
              juBian: '50kg'
            }
          ];

          break;
        //空钢瓶
        case 4:
          form.value.specs = [
            {
              name: '15L',
              juBian: '15kg'
            },
            {
              name: '50L',
              juBian: '50kg'
            }
          ];
          break;
        default:
          break;
      }
    }
  },
  {
    deep: true
  }
);

/** 查询产品列表 */
const getList = async () => {
  loading.value = true;
  const res = await getProductList(queryParams.value);
  productList.value = res.rows || [];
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
  queryParams.value.categoryType = null;
  queryParams.value.categoryId = null;
  handleQuery();
};

// 多选框选中数据
const handleSelectionChange = (selection: ProductVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.visible = true;
  dialog.value.title = '添加产品';
  form.value = {
    ...initFormData,
    specs: []
  };
};

/** 修改按钮操作 */
const handleUpdate = async (row) => {
  dialog.value.loading = true;
  dialog.value.visible = true;
  dialog.value.title = '修改产品';
  console.log('handleUpdate', row);
  const res = await getProductDetail(row.id);
  console.log('获取详情数据', res);
  // 获取对应的规格信息
  form.value = { ...res.data };
  // 确保specs字段存在
  if (!form.value.specs) {
    form.value.specs = [];
  }
  form.value.specs = (form.value.specs || []).map((spec) => {
    return {
      ...spec,
      usageIds: spec.usageVos ? spec.usageVos.map((u) => String(u.gasUsage)) : []
    };
  });

  dialog.value.loading = false;
};

/** 提交表单 */
const submitForm = () => {
  productFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // if (!form.value.specs || form.value.specs.length === 0) {
      //   proxy?.$modal.msgWarning('请至少添加一个规格型号');
      //   return;
      // }
      for (let i = 0; i < form.value.specs.length; i++) {
        const spec = form.value.specs[i];
        if (!spec.name) {
          proxy?.$modal.msgWarning(`第 ${i + 1} 行：规格型号不能为空`);
          return;
        }
        if (!spec.unit) {
          proxy?.$modal.msgWarning(`第 ${i + 1} 行：计量单位不能为空`);
          return;
        }
      }

      if (form.value.id) {
        console.log('编辑的的表单数据', form.value);
        // // 更新与新增规格、
        if (form.value.specs.length) {
          for (const spec of form.value.specs) {
            const params = {
              ...spec,
              commodityId: form.value.id,
              categoryId: form.value.categoryId,
              categoryName: form.value.categoryName
            };
            if (spec.id) {
              await updateProductSpecification(params);
            } else {
              await addProductSpecification(params);
            }
          }
        }
        console.log('表单数据--=-', form.value);
        await updateProduct(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        //新增商品时,会直接新增规格,无需再调用新增规格的接口
        await addProduct(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.value.visible = false;
      getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: ProductVO) => {
  const _ids = row.id || ids.value;
  await proxy?.$modal.confirm('确认删除该产品?');
  await delProduct(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  productFormRef.value?.resetFields();
};

const handleDeptClick = async (node) => {
  console.log('父组件拿到节点数据:', node);
  currentNode.value = node;
  queryParams.value.categoryType = null;
  queryParams.value.categoryId = null;
  console.log('NODE', node.parentId);
  //顶级分类查询与子级查询
  if (node.isTypeNode) {
    queryParams.value.categoryType = node.id;
  } else {
    queryParams.value.categoryId = node.id;
  }

  await getList();
};

/** 新增规格 */
const handleAddSpec = () => {
  if (!form.value.specs) {
    form.value.specs = [];
  }
  form.value.specs.push({
    name: '',
    code: '',
    juBian: '',
    image: '',
    remark: ''
  } as BizCommoditySpecBo);
};

/** 删除规格 */
const handleDeleteSpec = async (index: number) => {
  if (form.value.specs && form.value.id) {
    await delProductSpecification(form.value.specs[index].id);
  }
  form.value.specs.splice(index, 1);
};

const loadTree = async () => {
  try {
    const res = await categoryTree({} as any);
    const rows = (res?.data ?? []) as CommodityCategoryVO[];
    // setTreeOptions(rows);
    treeOptions.value = rows;
  } catch (error) {
    console.error('获取分类树失败', error);
  } finally {
  }
};

const onNodeClick = (data: TreeNodeItem) => {
  if (data.isTypeNode) return;
  // form.value.code = data.code || '';
  categoryNode.value = data || {};
  console.log('产品类型节点数据-', data);
};

onMounted(async () => {
  await getList();
  await loadTree();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
:deep(.upload-style) {
  height: 80px;
  .component-upload-image {
    height: 100%;
    text-align: center;
    display: flex;
    justify-content: center;
    .el-upload-list.el-upload-list--picture-card,
    .el-upload.el-upload--picture-card,
    .el-upload-list__item {
      height: 100%;
      width: 80px;
    }
  }
}
</style>
