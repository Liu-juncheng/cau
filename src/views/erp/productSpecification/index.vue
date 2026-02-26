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
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="specList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="编号" align="center" prop="code" width="120" />
        <el-table-column label="名称" align="center" prop="name" width="150" />
        <el-table-column label="商品名称" align="center" prop="commodityName" width="150" />
        <el-table-column label="产品分类" align="center" prop="categoryName" width="120" />
        <el-table-column label="图片" align="center" prop="image" width="100">
          <template #default="scope">
            <image-preview :src="scope.row.image" :width="50" :height="50" />
          </template>
        </el-table-column>
        <el-table-column label="聚变规格" align="center" prop="juBian" width="120" />
        <el-table-column label="单位" align="center" prop="unit" width="80" />
        <el-table-column label="备注" align="center" prop="remark" />

        <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="ProductSpec" lang="ts">
import { listProductSpecification, delProductSpecification } from '@/api/erp/productSpecification/index';
import { ProductSpecificationVO, ProductSpecificationQuery } from '@/api/erp/productSpecification/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const specList = ref<ProductSpecificationVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const queryParams = ref<ProductSpecificationQuery>({
  pageNum: 1,
  pageSize: 30,
  name: '',
  commodityId: undefined
});

const getList = async () => {
  loading.value = true;
  try {
    const res = await listProductSpecification(queryParams.value);
    specList.value = res.rows || [];
    total.value = res.total;
  } catch (error) {
    console.error('获取产品规格列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: ProductSpecificationVO[]) => {
  ids.value = selection.map((item) => item.id!);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 删除按钮操作 */
const handleDelete = async (row: ProductSpecificationVO) => {
  const _ids = row.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除产品规格编号为"' + _ids + '"的数据项？');
  await delProductSpecification(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

onMounted(() => {
  getList();
});
</script>
