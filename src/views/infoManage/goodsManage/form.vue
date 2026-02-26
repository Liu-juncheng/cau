<template>
  <div class="container-view">
    <div class="head">
      <div class="head-title">{{ pageTitle }}</div>
      <div class="head-operate">
        <el-button @click="cancel">取 消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">保 存</el-button>
      </div>
    </div>
    <div class="body" v-loading="loading">
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <div class="head-title">基本信息</div>
        <el-row :gutter="30" type="flex" class="p-[24px]">
          <el-col :span="6">
            <el-form-item label="产品名称" prop="name">
              <el-input
                v-model="form.name"
                placeholder="请选择产品"
                @click="!isFormDisabled && (productDialogVisible = true)"
                readonly
                :disabled="isFormDisabled"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="产品编码" prop="name">
              <el-input v-model="form.code" placeholder="由产品后带入" disabled></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="产品类型" prop="categoryId">
              <el-select v-model="form.categoryId" placeholder="由产品带入" style="width: 100%" disabled>
                <el-option-group v-for="group in categoryOptions" :key="group.id" :label="group.name">
                  <el-option v-for="item in group.categories" :key="item.id" :label="item.name" :value="item.id" />
                </el-option-group>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="照片">
              <imageUpload v-model="form.images" :isShowTip="false" :limit="1" :disabled="isFormDisabled" />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="head-title">价格库存</div>
        <el-row :gutter="30" type="flex" class="p-[24px]">
          <el-table :data="form.skus" ref="tableRef" row-key="id">
            <el-table-column type="index" label="序号" align="center" width="80" />
            <el-table-column label="规格型号" align="center" prop="name"> </el-table-column>
            <el-table-column label="计量单位" align="center" prop="unit"> </el-table-column>
            <el-table-column label="销售价" align="center" prop="price">
              <template #default="scope">
                <el-input-number v-model="scope.row.price" :min="0" controls-position="right" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="库存" align="center" prop="inventory">
              <template #default="scope">
                <el-input-number v-model="scope.row.inventory" :min="0" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="是否显示" align="center" prop="showStatus">
              <template #default="scope">
                <el-switch v-model="scope.row.showStatus" :active-value="true" :inactive-value="false"></el-switch>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="100">
              <template #default="scope">
                <el-button type="danger" link @click="handleDelete(scope.$index, scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-row>
        <div class="head-title">商品介绍</div>
        <el-row :gutter="30" type="flex" class="p-[24px]">
          <el-col>
            <el-input v-model="form.details" type="textarea" :rows="6" placeholder="请输入" :disabled="isFormDisabled"></el-input>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <ProductTreeSelect v-model="productDialogVisible" @selection-change="onProductSelect" :multiple="false" />
  </div>
</template>

<script setup lang="ts">
const { proxy } = getCurrentInstance();

import { categoryTree } from '@/api/erp/commodityCategroy/index';

import {
  addGoods,
  updateGoods,
  getGoodsDetail,
  getProductList,
  getProductSpecList,
  updateSkuItem,
  deleteSkuItem
} from '@/api/infoManage/goodsManage/index';
import { goodsVO, BizMallSkuVo, goodsForm } from '@/api/infoManage/goodsManage/types';

import { rewriteDefault } from 'vue/compiler-sfc';

const { customer_level, customer_type, pipeline_type, business_direction, is_ipo, financing_stage } = toRefs(
  proxy?.useDict('customer_level', 'customer_type', 'pipeline_type', 'business_direction', 'is_ipo', 'financing_stage')
);

const loading = ref(false);
const buttonLoading = ref(false);
const router = useRouter();
const formRef = ref(null);
const route = useRoute();

const operationType = ref('');
// 编辑模式下禁用）
const isFormDisabled = computed(() => !!operationType.value);

const productDialogVisible = ref(false);

// 产品分类选项
const categoryOptions = ref([]);

const pageTitle = ref('');

const initFormData: goodsForm = {
  name: '',
  code: '',
  categoryId: '',
  picture: null,
  details: '',
  skus: []
};

const data = reactive({
  form: { ...initFormData },
  rules: {
    name: [{ required: true, message: '产品名称不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '产品编码不能为空', trigger: 'blur' }],
    categoryId: [{ required: true, message: '产品类型不能为空', trigger: 'blur' }]
  }
});

const { form, rules } = toRefs(data);

// 获取产品分类树
const getCategoryTree = async () => {
  try {
    const res = await categoryTree();
    if (res.code === 200) {
      categoryOptions.value = res.data;
    }
  } catch (error) {
    console.error('获取产品分类失败:', error);
  }
};

const onProductSelect = async (row) => {
  console.log('父组件收到的选中产品：', row);
  if (!row) {
    form.value.skus = [];
  }
  try {
    form.value.commodityId = row.commodityId || '';
    form.value.categoryId = row.categoryId || '';
    form.value.name = row.name || '';
    form.value.code = row.code || '';
    loading.value = true;
    //查询该产品下的规格信息
    const res = await getProductSpecList(row.commodityId || '');
    console.log('规格产品返回', res.data);
    if (res.data && res.data.length) {
      form.value.skus = res.data || [];
    } else {
      form.value.skus = [];
      proxy?.$modal.msgWarning('该分类下暂无产品规格');
    }
  } catch (error) {
    console.error('获取产品列表失败:', error);
    proxy?.$modal.msgError('获取产品列表失败');
  } finally {
    loading.value = false;
  }
};

// 删除价格库存行
const handleDelete = async (index: number, row: BizMallSkuVo) => {
  console.log('row-当前行', row);
  if (row.spuId && row.id) {
    await deleteSkuItem(row.spuId, row.id);
  }
  form.value.skus.splice(index, 1);
};

const getDetailData = async (id: string) => {
  loading.value = true;
  const res = await getGoodsDetail(id);
  console.log('详情返回', res.data);
  // 确保 price 和 inventory 是数字类型，showStatus 转换为布尔值
  const skus =
    res.data.skus?.map((sku: any) => ({
      ...sku,
      price: Number(sku.price) || 0,
      inventory: Number(sku.inventory) || 0
    })) || [];

  form.value = {
    ...res.data,
    skus: skus
  };
  loading.value = false;
  console.log('获取详情-----新增/编辑页面---------', form.value);
};

watch(
  [() => route.query.id, () => route.query.operationType],
  async ([id, type]) => {
    if (id) {
      pageTitle.value = '编辑商品';
      await getDetailData(id as string);
      operationType.value = type as string;
    } else {
      pageTitle.value = '新增商品';
      operationType.value = '';
    }
  },
  { immediate: true }
);

// 表单重置
const reset = () => {
  form.value = { ...initFormData };
};

const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;

    // 校验价格和库存
    if (form.value.skus && form.value.skus.length > 0) {
      for (let i = 0; i < form.value.skus.length; i++) {
        const item = form.value.skus[i];
        if (item.price === undefined || item.price === null || item.price === '') {
          proxy?.$modal.msgWarning(`请填写第 ${i + 1} 行的销售价`);
          return;
        }
        if (item.inventory === undefined || item.inventory === null || item.inventory === '') {
          proxy?.$modal.msgWarning(`请填写第 ${i + 1} 行的库存`);
          return;
        }
      }
    }

    buttonLoading.value = true;
    const skusList = form.value.skus.map((item) => {
      return {
        ...item,
        commoditySpecId: item.id,
        price: item.price,
        inventory: item.inventory || 0,
        showStatus: item.showStatus ?? false // 默认为 false
      };
    });
    const params = {
      ...form.value,
      skus: skusList
    };
    try {
      if (form.value.id) {
        console.log('form,.valiuer', form.value);
        // await updateGoods(form.value.id, params);
        //目前编辑操作-只支持修改sku列表
        for (const sku of form.value.skus) {
          await updateSkuItem(sku.spuId, sku);
        }
        console.log('修改单个sku列表-=---', params);
        proxy?.$modal.msgSuccess('操作成功');
      } else {
        await addGoods(params);
        console.log('新增11', params);
      }
      console.log('提交的参数', form.value);
      cancel();
    } finally {
      buttonLoading.value = false;
    }
  });
};

const cancel = () => {
  reset();
  router.back();
};

onMounted(async () => {
  await getCategoryTree();
});
</script>

<style lang="scss">
.el-cascader-menu {
  max-width: 210px;
}
</style>

<style lang="scss" scoped>
.container-view {
  box-sizing: border-box;
  background: #f1f3f5;
  height: 100%;
  width: 100%;
  padding: 16px;
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding: 16px;
    .head-title {
      font-size: 18px;
    }
  }
  .body {
    height: 100%;
    margin-top: 16px;
    background: #fff;
    .head-title {
      height: 40px;
      line-height: 40px;
      background: #eff5ff;
      padding-left: 16px;
      color: #409eff;
      font-size: 16px;
    }
  }
}

:deep(.inventory-add) {
  .el-form-item__label {
    opacity: 0;
  }
  .el-form-item__content {
    .el-button {
      width: 140px;
    }
  }
}
</style>
