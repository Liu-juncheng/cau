<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="80px">
            <el-form-item label="模板名称" prop="templateName">
              <el-input v-model="queryParams.templateName" placeholder="请输入模板名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="templateStatus">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 200px">
                <el-option label="启用" :value="1" />
                <el-option label="禁用" :value="0" />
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

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleOperation(null, 'add')">新增</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="templateList" style="height: 100vh">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="模板名称" align="center" prop="templateName" />
        <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
        <el-table-column label="状态" align="center" prop="templateStatus">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建人" align="center" prop="createBy" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" fixed="right" width="180">
          <template #default="scope">
            <el-button link type="primary" @click="handleOperation(scope.row, 'detail')">详情</el-button>
            <el-button link type="primary" @click="handleOperation(scope.row, 'edit')">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="DeductTemplateSet" lang="ts">
import { getDeductTemplateList, deleteDeductTemplate } from '@/api/system/deductTemplateSet/index';
import { DeductTemplateVO, DeductTemplateQuery } from '@/api/system/deductTemplateSet/types';
import { useRouter } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const templateList = ref<DeductTemplateVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const queryParams = reactive<DeductTemplateQuery>({
  pageNum: 1,
  pageSize: 30,
  templateName: '',
  status: undefined
});

/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const response = await getDeductTemplateList(queryParams);
    templateList.value = response.rows;
    total.value = response.total;
  } catch (error) {
    console.error('获取模板列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 新增/编辑/详情操作 */
const handleOperation = (row: DeductTemplateVO | null, type: 'add' | 'edit' | 'detail') => {
  const query: any = { type };
  if (row) {
    query.id = row.id;
  }
  router.push({
    path: '/system/deductTemplateForm',
    query
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: DeductTemplateVO) => {
  try {
    await proxy?.$modal.confirm(`是否确认删除名称为"${row.templateName}"的模版?`);
    loading.value = true;
    await deleteDeductTemplate(row.id);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
    }
  } finally {
    loading.value = false;
  }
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
