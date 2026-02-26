<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryForm" :inline="true" label-width="auto">
            <el-form-item label="报表名称" prop="reportName">
              <el-input v-model="queryForm.reportName" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="统计周期" prop="dateRange">
              <el-date-picker
                v-model="queryForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="生成状态" prop="status">
              <el-select v-model="queryForm.status" placeholder="请选择生成状态" clearable>
                <el-option label="生成中" :value="0" />
                <el-option label="生成完成" :value="1" />
                <el-option label="生成失败" :value="2" />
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

    <el-card shadow="never" class="h-[100vh]">
      <template #header>
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <el-button type="primary" @click="openAddDialog">新增</el-button>
          </div>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </div>
      </template>

      <div>
        <el-table v-loading="loading" :data="tableData" show-overflow-tooltip>
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="报表名称" align="center" prop="reportName" />
          <el-table-column label="提成模板" align="center" prop="templateName" />
          <el-table-column label="统计周期" align="center" width="280">
            <template v-slot="scope"> {{ scope.row.startDate }} 至 {{ scope.row.endDate }} </template>
          </el-table-column>
          <el-table-column label="生成状态" align="center" prop="status" width="120">
            <template v-slot="scope">
              <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" prop="remark" />
          <el-table-column fixed="right" label="操作" align="center" width="200">
            <template v-slot="scope">
              <el-button link type="primary" @click="openDetailDialog(scope.row)">详情</el-button>
              <el-button link type="danger" @click="deleteItem(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="">
          <pagination
            v-show="pagination.total > 0"
            v-model:page="pagination.pageNum"
            v-model:limit="pagination.pageSize"
            :total="pagination.total"
            @pagination="getList"
          />
        </div>
      </div>
    </el-card>

    <!-- 新增弹窗 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px" append-to-body @close="closeDialog">
      <el-form v-if="!isDetailView" ref="addFormRef" :model="addForm" :rules="addFormRules" label-width="100px" label-position="top">
        <el-row :gutter="30" type="flex">
          <el-col :span="24">
            <el-form-item label="报表名称" prop="reportName" required>
              <el-input v-model="addForm.reportName" placeholder="请输入报表名称" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="30" type="flex">
          <el-col :span="24">
            <el-form-item label="提成模板" prop="templateId" required>
              <el-select v-model="addForm.templateId" placeholder="请选择提成模板" :loading="templateLoading">
                <el-option v-for="item in templateList" :key="item.id" :label="item.templateName" :value="item.id"> </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="统计周期" prop="dateRange" required>
          <el-date-picker
            v-model="addForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :default-time="undefined"
            clearable
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="addForm.remark" type="textarea" :rows="4" placeholder="请输入备注" clearable />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{ isDetailView ? '关闭' : '取消' }}</el-button>
          <el-button v-if="!isDetailView" type="primary" @click="saveForm">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Wage" lang="ts">
import Pagination from '@/components/Pagination/index.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getCommissionReportList, getCommissionReportDetail, addCommissionReport, deleteCommissionReport } from '@/api/infoManage/wageStatistics';
import { getDeductTemplateList } from '@/api/system/deductTemplateSet';
import type { BizCommissionReportVo, BizCommissionReportQuery, BizCommissionReportForm } from '@/api/infoManage/wageStatistics/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const queryFormRef = ref<any>(null);
const addFormRef = ref<any>(null);

const tableData = ref<BizCommissionReportVo[]>([]);
const loading = ref<boolean>(false);
const showSearch = ref<boolean>(true);
const templateLoading = ref<boolean>(false);
const dialogVisible = ref<boolean>(false);
const isDetailView = ref<boolean>(false);
const dialogTitle = ref<string>('');

const pagination = ref({
  pageNum: 1,
  pageSize: 30,
  total: 0
});

const queryForm = ref<BizCommissionReportQuery>({
  reportName: '',
  dateRange: [],
  status: undefined
});

const addForm = ref<Partial<BizCommissionReportForm> & { dateRange: string[] }>({
  reportName: '',
  templateId: undefined,
  dateRange: [],
  remark: ''
});

const templateList = ref<Array<Record<string, any>>>([]);

const addFormRules = {
  reportName: [{ required: true, message: '请输入报表名称', trigger: 'blur' }],
  templateId: [{ required: true, message: '请选择提成模板', trigger: 'change' }],
  dateRange: [{ required: true, message: '请选择统计周期', trigger: 'change' }]
};

// 获取状态文本
const getStatusText = (status: number | undefined): string => {
  const statusMap: Record<number, string> = {
    0: '生成中',
    1: '生成完成',
    2: '生成失败'
  };
  return statusMap[status ?? -1] || '未知';
};

// 获取状态标签类型
const getStatusType = (status: number | undefined): 'info' | 'success' | 'danger' => {
  const typeMap: Record<number, 'info' | 'success' | 'danger'> = {
    0: 'info',
    1: 'success',
    2: 'danger'
  };
  return typeMap[status ?? -1] || 'info';
};

// 加载提成模板列表
const loadTemplateList = async () => {
  try {
    templateLoading.value = true;
    const res = await getDeductTemplateList();
    templateList.value = res.rows || [];
  } catch (error) {
    console.error('加载提成模板列表失败:', error);
    proxy?.$modal.msgError('加载提成模板列表失败');
  } finally {
    templateLoading.value = false;
  }
};

// 查询工资统计
const getList = async () => {
  loading.value = true;
  try {
    const query: BizCommissionReportQuery = {
      reportName: queryForm.value.reportName,
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      status: queryForm.value.status
    };

    if (queryForm.value.dateRange && queryForm.value.dateRange.length === 2) {
      query.startDate = queryForm.value.dateRange[0];
      query.endDate = queryForm.value.dateRange[1];
    }
    const res = await getCommissionReportList(query);
    if (res.rows) {
      tableData.value = res.rows;
      pagination.value.total = res.total;
    }
  } catch (error) {
    console.error('获取工资统计失败:', error);
    proxy?.$modal.msgError('获取工资统计失败');
  } finally {
    loading.value = false;
  }
};

// 搜索按钮操作
const handleQuery = () => {
  pagination.value.pageNum = 1;
  getList();
};

// 重置按钮操作
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

// 打开新增弹窗
const openAddDialog = () => {
  dialogVisible.value = true;
  isDetailView.value = false;
  dialogTitle.value = '新增工资统计';
  addForm.value = {
    reportName: '',
    templateId: undefined,
    dateRange: [],
    remark: ''
  };
  addFormRef.value?.resetFields();
};

// 打开详情页面
const openDetailDialog = async (row: BizCommissionReportVo) => {
  router.push({ path: '/infoManage/wageDetail', query: { id: row.id } });
};

// 关闭弹窗
const closeDialog = () => {
  dialogVisible.value = false;
  addFormRef.value?.resetFields();
};

// 保存表单
const saveForm = async () => {
  await addFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true;
        const submitData: BizCommissionReportForm = {
          reportName: addForm.value.reportName!,
          templateId: addForm.value.templateId!,
          startDate: addForm.value.dateRange![0],
          endDate: addForm.value.dateRange![1],
          remark: addForm.value.remark
        };

        await addCommissionReport(submitData);
        ElMessage({
          message: '保存成功',
          type: 'success'
        });
        closeDialog();
        await getList();
      } catch (error) {
        console.error('保存失败:', error);
        proxy?.$modal.msgError('保存失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

// 删除行
const deleteItem = (row: BizCommissionReportVo) => {
  ElMessageBox.confirm('确定删除该工资统计报表吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        loading.value = true;
        await deleteCommissionReport(row.id!);
        ElMessage({
          message: '删除成功',
          type: 'success'
        });
        await getList();
      } catch (error) {
        console.error('删除失败:', error);
        proxy?.$modal.msgError('删除失败');
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {});
};

onMounted(async () => {
  await getList();
  await loadTemplateList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}

:deep(.el-card__header) {
  padding: 12px 20px;
}

.header-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
}
</style>
