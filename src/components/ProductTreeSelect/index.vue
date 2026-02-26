<template>
  <div class="view-content">
    <el-dialog title="选择产品" v-model="visible" width="60%" append-to-body v-if="visible">
      <div class="dialog-content">
        <div class="view-left mr-[16px]">
          <customTreeCrud @node-click="handleDeptClick" :isCrud="false"></customTreeCrud>
        </div>
        <div class="flex-1 overflow-auto table-container">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="产品编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入产品编号" clearable />
            </el-form-item>
            <el-form-item label="产品名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入产品名称" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleProductQuery">搜索</el-button>
              <el-button icon="Refresh" @click="handleProductRest">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table
            ref="tableRef"
            :data="productList"
            border
            @selection-change="handleProductSelectionChange"
            @row-click="handleRowClick"
            v-loading="loading"
            highlight-current-row
          >
            <el-table-column v-if="props.multiple" type="selection" width="55" align="center" />
            <el-table-column v-else type="radio" width="55" align="center">
              <template #default="scope">
                <el-radio v-model="selectedRadio" :label="scope.$index">&nbsp;</el-radio>
              </template>
            </el-table-column>
            <el-table-column label="产品编号" align="center" prop="code" />
            <!-- commodityCode -->
            <el-table-column label="产品名称" align="center" prop="name" />
            <!-- commodityName -->
            <template v-if="props.multiple">
              <el-table-column label="规格型号" align="center" prop="spec" />
              <el-table-column label="计量单位" align="center" prop="unit" />
            </template>
            <template v-if="!props.multiple">
              <el-table-column label="助记码" align="center" prop="mnemonicCode" />
              <el-table-column label="备注" align="center" prop="remark" />
            </template>
          </el-table>
          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="loadProductList"
          />
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="confirmSelectProduct">确 定</el-button>
          <el-button @click="visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, toRefs, onMounte, defineProps, defineEmits } from 'vue';
import { getProductList, getProductListSpec, addProduct, getProductDetail, updateProduct, delProduct } from '@/api/storeManage/productManage/index';
import { ProductForm, ProductQuery, ProductVO, BizCommoditySpecBo } from '@/api/storeManage/productManage/types';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  multiple: { type: Boolean, default: true } // true: 多选, false: 单选
});

const emit = defineEmits(['update:modelValue', 'selection-change']);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const loading = ref(false);
const productList = ref<ProductVO[]>([]);
const selectedProducts = ref<ProductVO[]>([]);
const selectedRadio = ref<number>(-1);
const tableRef = ref();
const total = ref(0);

const initQueryParams: ProductQuery = {
  pageNum: 1,
  pageSize: 10,
  code: '',
  name: '',
  categoryId: '',
  categoryType: ''
};

const data = reactive<PageData<{}, ProductQuery>>({
  queryParams: { ...initQueryParams },
  form: {},
  rules: {}
});
const { queryParams, form, rules } = toRefs(data);

const handleProductQuery = () => {
  queryParams.value.pageNum = 1;
  loadProductList();
};

const handleProductRest = () => {
  queryParams.value = { ...initQueryParams };
  loadProductList();
};

/** 查询产品列表 */
const loadProductList = async () => {
  loading.value = true;
  let res = {};

  // 商品旗下有多个规格,拆分为一个商品对应多个规格列表,适用多选规格场景
  // 区分两种接口调用： 商品列表：调用/biz/erp/commodity。采购/出入库 调用：/biz/erp/commodity/spec/page
  if (props.multiple) {
    // 多规格  采购  出入库
    res = await getProductListSpec(queryParams.value);
    console.log('getProductListSpec-采购/出入库', res.rows);
    total.value = res.total;
    productList.value = (res.rows || []).map((item) => {
      // if (!item.specs || item.specs.length === 0) {
      //   return {
      //     commodityId: item.id,
      //     categoryId: item.categoryId,
      //     categoryName: item.categoryName,
      //     code: item.code || '',
      //     name: item.name,
      //     spec: '',
      //     unit: ''
      //   };
      // }
      // return item.specs.map((spec) => ({
      //   commodityId: item.id,
      //   categoryId: item.categoryId,
      //   categoryName: item.categoryName,
      //   id: spec.id,
      //   code: spec.commodityCode || '',
      //   name: spec.commodityName,
      //   spec: spec.name,
      //   unit: spec.unit
      // }));
      return {
        commodityId: item.id,
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        id: item.id,
        code: item.commodityCode || '',
        name: item.commodityName,
        spec: item.name,
        unit: item.unit,
        originData: item
      };
    });
  } else {
    // 产品/商品新增等
    res = await getProductList(queryParams.value);
    console.log('getProductList：商品', res.rows);
    total.value = res.total;
    productList.value = (res.rows || []).map((item) => {
      return {
        ...item,
        commodityId: item.id
      };
    });
  }
  loading.value = false;
};

/** 产品选择变化 (多选模式) */
const handleProductSelectionChange = (selection: any[]) => {
  if (props.multiple) {
    selectedProducts.value = selection;
  }
};

/** 行点击事件 (单选模式) */
const handleRowClick = (row: any, column: any, event: any) => {
  // console.log('单选的数据', row);
  if (!props.multiple) {
    const index = productList.value.findIndex((item) => item === row);
    selectedRadio.value = index;
    selectedProducts.value = [row];
  }
};

// 产品分类节点
const handleDeptClick = async (data) => {
  console.log('data-节点', data);
  queryParams.value.categoryType = null;
  queryParams.value.categoryId = null;
  if (data.isTypeNode) {
    queryParams.value.categoryType = data.id;
  } else {
    queryParams.value.categoryId = data.id;
  }
  await loadProductList();
};

const confirmSelectProduct = () => {
  if (!props.multiple && selectedProducts.value.length === 0) {
    ElMessage.warning('请选择一个产品');
    return;
  }
  if (props.multiple && selectedProducts.value.length === 0) {
    ElMessage.warning('请至少选择一个产品');
    return;
  }

  visible.value = false;
  console.log('传递给父组件的产品数据:', selectedProducts.value);
  // 单选模式返回单个对象，多选模式返回数组
  emit('selection-change', props.multiple ? selectedProducts.value : selectedProducts.value[0]);
};

const resetSelection = async () => {
  // 清空选中数据
  selectedProducts.value = [];
  selectedRadio.value = -1;
  await nextTick();
  if (tableRef.value) {
    tableRef.value.clearSelection?.();
    tableRef.value.setCurrentRow?.(null);
  }
};

watch(
  () => visible.value,
  async (val) => {
    if (val) {
      await resetSelection();
    }
  }
);

onMounted(async () => {
  await loadProductList();
});
</script>
<style scoped lang="scss">
.dialog-content {
  display: flex;
  justify-content: space-between;
  height: 600px;
  overflow: hidden;
}

.view-left {
  width: 250px;
}

.table-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-table) {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
