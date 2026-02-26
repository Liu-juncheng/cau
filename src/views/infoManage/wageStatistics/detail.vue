<template>
  <div class="container-view">
    <div class="head mb-4">
      <div class="head-title">工资统计详情</div>
      <div class="head-operate">
        <el-button @click="cancel">返 回</el-button>
      </div>
    </div>
    <div class="bg-white p-[16px] mb-[16px] width-[100%]">
      <div class="flex justify-between w-[100%] mb-[16px]">
        <div class="span text-primary">{{ reportData.reportName }}</div>
        <div class="span text-gray-500">{{ reportData.startDate }} - {{ reportData.endDate }} | {{ reportData.templateName }}</div>
      </div>
      <div class="flex justify-between">
        <div>
          <el-button @click="onToggleEditTc(true)">编辑</el-button>
          <!-- <el-button v-print="printObj">打印</el-button> -->
          <el-button @click="print">打印</el-button>
        </div>
        <div>
          <right-toolbar :search="false" @query-table="getItemList"></right-toolbar>
        </div>
      </div>
    </div>
    <div class="body" v-loading="loading">
      <el-form ref="formRef" :model="queryForm" :inline="true" label-width="auto">
        <el-form-item label="送气工姓名" prop="courierName">
          <el-input placeholder="请输入" clearable v-model="queryForm.courierName" />
        </el-form-item>
        <el-form-item label="部门" prop="deptIds">
          <el-tree-select
            v-model="queryForm.deptIds"
            placeholder="请选择部门"
            :data="departmentTreeData"
            filterable
            show-checkbox
            clearable
            default-expand-all
            multiple
          />
        </el-form-item>
        <!-- <el-form-item label="送气工" prop="courierIds">
          <el-tree-select
            v-model="queryForm.courierIds"
            placeholder="请选择送气工"
            show-checkbox
            :data="userTreeData"
            filterable
            clearable
            default-expand-all
            multiple
          />
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <div id="printArea">
        <!-- <h1 class="print-header">{{ reportData.reportName }}</h1> -->
        <el-table v-loading="loading" :data="tableData" show-overflow-tooltip>
          <template v-for="col in columns" :key="col.title || col.data">
            <!--  children 的分组列 -->
            <el-table-column v-if="col.children && col.children.length" :label="col.title" :align="col.align" :class-name="col.className">
              <el-table-column v-for="child in col.children" :key="child.data" :prop="child.data" :align="child.align" :width="child.width">
                <template #header>
                  <div v-if="child.type === 'item'" class="column-header">
                    <div class="title">{{ child.title.name }}</div>
                    <div class="price">{{ child.title.price }}</div>
                  </div>
                  <div v-else class="header-single">
                    {{ child.title }}
                  </div>
                </template>
              </el-table-column>
            </el-table-column>
            <!--  普通列 / index / slot 列 -->
            <el-table-column
              v-else
              :type="col.type"
              :label="col.title"
              :prop="col.data"
              :align="col.align"
              :width="col.width"
              :fixed="col.fixed"
              :class-name="col.className"
            >
              <!-- slot 列 -->
              <template v-if="col.slot" #default="{ row }">
                <template v-if="col.slot === 'manualDeduct'">
                  <el-button link type="primary" @click="onOpenDeductionDetail(row)">
                    {{ row.manualDeductAmount || 0 }}
                  </el-button>
                </template>

                <template v-else-if="col.slot === 'operation'">
                  <el-button link type="primary" @click="onAddDeduc(row)"> 添加扣款 </el-button>
                </template>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>

      <pagination :total="pagination.total" v-model:page="pagination.pageNum" v-model:limit="pagination.pageSize" @pagination="onPagination" />
    </div>
    <!-- 弹窗 -->
    <!-- 编辑 -->
    <el-dialog :title="dialogEdit.title" v-model="dialogEdit.visible" width="600" append-to-body>
      <el-form ref="editFormRef" :model="editForm" :rules="editFormRules" label-width="100px" label-position="top">
        <el-row :gutter="30" type="flex">
          <el-col :span="12">
            <el-form-item label="报表名称" prop="reportName" required>
              <el-input v-model="editForm.reportName" placeholder="请输入报表名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提成模板" prop="templateId" class="width-100" required>
              <el-select v-model="editForm.templateId" placeholder="请选择提成模板">
                <el-option v-for="item in templateList" :key="item.id" :label="item.templateName" :value="item.id"> </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="统计周期" prop="dateRange" class="width-100" required>
          <el-date-picker
            v-model="editForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="备注" prop="remark" class="width-100">
          <el-input v-model="editForm.remark" type="textarea" :rows="4" class="width-100" placeholder="请输入备注" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="onEditCancel">取消</el-button>
          <el-button type="primary" @click="onEditSave">保存</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 添加扣款 -->
    <el-dialog :title="dialogDeduc.title" v-model="dialogDeduc.visible" width="600" append-to-body>
      <el-form ref="deducFormRef" :model="deducForm" :rules="deducFormRules" label-width="100px" label-position="top">
        <el-form-item label="摘要" prop="note" class="width-100" required>
          <el-input placeholder="请输入摘要" v-model="deducForm.note" class="width-100" />
        </el-form-item>
        <el-form-item label="扣款金额" prop="amount" class="width-100" required>
          <el-input placeholder="请输入扣款金额" v-model="deducForm.amount" class="width-100" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="onDeducCancel">取消</el-button>
          <el-button type="primary" @click="onDeducSave">保存</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 扣款明细 -->
    <el-dialog :title="deductionDetailTc.title" v-model="deductionDetailTc.visible" width="60%" append-to-body>
      <el-table v-loading="loading" :data="deductionDetailData" show-overflow-tooltip>
        <el-table-column label="扣款金额" align="center" prop="amount" />
        <el-table-column label="摘要" align="center" prop="summary" />
        <el-table-column label="备注" align="center" prop="remark" />
        <el-table-column label="操作" align="center" width="120">
          <template v-slot="scope">
            <el-button type="text" @click="onDeleteDeducDetail(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <pagination
          v-show="deducDetailPagination.total > 0"
          :total="deducDetailPagination.total"
          v-model:page="deducDetailPagination.pageNum"
          v-model:limit="deducDetailPagination.pageSize"
          @pagination="onDeducDetailPagination"
        />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="onCancelDeducDetail">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import Pagination from '@/components/Pagination/index.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getCommissionReportDetail,
  getCommissionReportItemList,
  getCommissionDeductionList,
  addCommissionDeduction,
  deleteCommissionDeduction,
  editCommissionReport
} from '@/api/infoManage/wageStatistics';
import { getDeductTemplateList, getDeductTemplateDetail } from '@/api/system/deductTemplateSet';
import { listDept } from '@/api/system/dept';
import { listUserByRole } from '@/api/system/user';
import type {
  BizCommissionReportVo,
  BizCommissionReportItemVo,
  BizCommissionReportItemQuery,
  BizCommissionDeductionVo,
  BizCommissionReportUpdateForm
} from '@/api/infoManage/wageStatistics/types';
import wage_statistics_panels from '@/views/printDesigner/templateJson/wage_statistics_panels'; //工资统计模板
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const router = useRouter();
const route = useRoute();
const formRef = ref<any>(null);
const editFormRef = ref<any>(null);
const deducFormRef = ref<any>(null);

const loading = ref<boolean>(false);
const reportId = ref<string | number>('');
const reportData = ref<BizCommissionReportVo>({});
const templateList = ref<any[]>([]);
const departmentList = ref<any[]>([]);
const departmentTreeData = ref<Array<Record<string, any>>>([]);
const userList = ref<any[]>([]);
const userTreeData = ref<Array<Record<string, any>>>([]);
const templateDetail = ref<any>(null);

const tableData = ref<BizCommissionReportItemVo[]>([]);
const columns = ref<Array<Record<string, any>>>([
  {
    type: 'index',
    title: '序号',
    width: 60,
    align: 'center',
    fixed: 'left'
  },
  {
    title: '人员姓名',
    data: 'courierName',
    align: 'center',
    fixed: 'left'
  },
  {
    title: '岗位',
    data: 'positionName',
    align: 'center',
    fixed: 'left'
  },
  {
    title: '部门',
    data: 'deptName',
    align: 'center',
    fixed: 'left',
    width: 120
  },

  {
    title: '订单',
    key: 'order',
    align: 'center',
    className: 'td-bg-white',
    subtotalProp: 'orderSubtotalAmount',
    children: []
  },
  {
    title: '工单',
    key: 'work',
    align: 'center',
    className: 'td-bg-white',
    subtotalProp: 'workSubtotalAmount',
    children: []
  },
  {
    title: '投诉扣款',
    key: 'complaint',
    align: 'center',
    className: 'td-bg-white',
    subtotalProp: 'complaintSubtotalAmount',
    children: []
  },

  {
    title: '扣款',
    data: 'manualDeductAmount',
    align: 'center',
    fixed: 'right',
    slot: 'manualDeduct'
  },
  {
    title: '合计',
    data: 'totalAmount',
    align: 'center',
    fixed: 'right'
  },
  {
    title: '操作',
    align: 'center',
    fixed: 'right',
    width: 180,
    slot: 'operation'
  }
]);

const deductionDetailData = ref<BizCommissionDeductionVo[]>([]);
const currentReportItem = ref<BizCommissionReportItemVo | null>(null);

const printObj = ref({
  id: 'printArea',
  extraHead: ''
});

const queryForm = ref<{
  courierName?: string;
  deptIds?: (number | string)[];
  // courierIds?: (number | string)[];
}>({
  courierName: '',
  deptIds: []
  // courierIds: []
});

const editForm = ref<{
  reportName: string;
  templateId?: number;
  dateRange: string[];
  remark?: string;
  items: BizCommissionReportItemVo[];
}>({
  reportName: '',
  templateId: undefined,
  dateRange: [],
  remark: '',
  items: []
});

const deducForm = ref<{
  note: string;
  amount: string;
}>({
  note: '',
  amount: ''
});

const editFormRules = {
  reportName: [{ required: true, message: '请输入报表名称', trigger: 'blur' }],
  templateId: [{ required: true, message: '请选择提成模板', trigger: 'change' }],
  dateRange: [{ required: true, message: '请选择统计周期', trigger: 'change' }]
};

const deducFormRules = {
  note: [{ required: true, message: '请输入摘要', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入扣款金额', trigger: 'blur' }]
};

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
});

const deducDetailPagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
});

const dialogEdit = ref({
  title: '编辑报表',
  visible: false
});

const dialogDeduc = ref({
  title: '添加扣款',
  visible: false
});

const deductionDetailTc = ref({
  title: '扣款明细',
  visible: false
});

watch(
  () => route.query.id,
  async (newId) => {
    if (newId) {
      reportId.value = newId as string;
      await getReportDetail();
      await getItemList();
    }
  }
);

const genLabel = (item: any) => ({
  name: item.itemName,
  price: `(${item.quantity}${item.quantityUnit}/${item.amount}${item.amountUnit})`
});

// 加载提成模板列表
const loadTemplateList = async () => {
  try {
    const res = await getDeductTemplateList({ pageSize: 1000 });
    templateList.value = res.rows || [];
  } catch (error) {
    console.error('加载提成模板列表失败:', error);
  }
};

// 加载模板详情并生成动态列
const loadTemplateDetail = async (templateId: string | number) => {
  try {
    const res = await getDeductTemplateDetail(templateId);
    templateDetail.value = res.data || {};
    const COLUMN_MAP = {
      order: {
        key: 'order',
        itemsKey: 'orderItems',
        subtotalProp: 'orderSubtotalAmount',
        props: ['orderCylinderAmount', 'orderAccessoryAmount']
      },
      work: {
        key: 'work',
        itemsKey: 'workOrderItems',
        subtotalProp: 'workSubtotalAmount',
        props: ['workPrecheckAmount', 'workCloseAmount', 'workRecycleAmount', 'workRentalAmount', 'workReturnAmount']
      },
      complaint: {
        key: 'complaint',
        itemsKey: 'complaintItems',
        subtotalProp: 'complaintSubtotalAmount',
        props: ['complaintAttitudeAmount', 'complaintNoUpstairsAmount', 'complaintSlowAmount', 'complaintWrongItemAmount', 'complaintOtherAmount']
      }
    };
    Object.values(COLUMN_MAP).forEach((cfg) => {
      const items = templateDetail.value[cfg.itemsKey] || [];
      if (!items.length) return;

      const col = columns.value.find((c) => c.key === cfg.key);
      if (!col) return;

      col.children = [
        ...items.map((item: any, index: number) => ({
          title: genLabel(item),
          type: 'item',
          data: cfg.props[index],
          width: '160',
          align: 'center'
        })),
        {
          title: '小计',
          type: 'subtotal',
          data: cfg.subtotalProp,
          width: 120,
          align: 'center'
        }
      ];
    });
  } catch (error) {
    console.error('加载模板详情失败:', error);
  }
};

// 获取部门列表
const getDepList = async () => {
  try {
    const res = await listDept();
    if (res.data) {
      departmentList.value = res.data;
      // 转换为树形结构
      departmentTreeData.value = buildDeptTree(res.data);
    }
  } catch (error) {
    console.error('获取部门列表失败:', error);
  }
};

// 构建部门树
const buildDeptTree = (depts: any[]): Array<Record<string, any>> => {
  const map = new Map();
  const roots: Array<Record<string, any>> = [];
  depts.forEach((dept) => {
    map.set(dept.deptId, {
      value: dept.deptId,
      label: dept.deptName,
      children: []
    });
  });

  depts.forEach((dept) => {
    const node = map.get(dept.deptId);
    if (dept.parentId === 0) {
      roots.push(node);
    } else {
      const parent = map.get(dept.parentId);
      if (parent) {
        parent.children.push(node);
      }
    }
  });

  return roots;
};

// 获取用户列表
const getUserList = async () => {
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    if (res.rows) {
      userList.value = res.rows;
      userTreeData.value = res.rows.map((user: any) => ({
        value: String(user.userId),
        label: user.nickName
      }));
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
};

// 获取报表详情
const getReportDetail = async () => {
  try {
    loading.value = true;
    const res = await getCommissionReportDetail(reportId.value);
    reportData.value = res.data || {};
    // 初始化编辑表单
    editForm.value = {
      reportName: reportData.value.reportName || '',
      templateId: reportData.value.templateId,
      dateRange: [reportData.value.startDate || '', reportData.value.endDate || ''] as string[],
      remark: reportData.value.remark || '',
      items: reportData.value.items || []
    };
    // 获取模板详情并生成动态列
    if (reportData.value.templateId) {
      await loadTemplateDetail(reportData.value.templateId);
    }
  } catch (error) {
    console.error('获取报表详情失败:', error);
    proxy?.$modal.msgError('获取报表详情失败');
  } finally {
    loading.value = false;
  }
};

// 获取报表明细列表
const getItemList = async () => {
  try {
    loading.value = true;
    const query: BizCommissionReportItemQuery = {
      reportId: reportId.value,
      courierName: queryForm.value.courierName,
      deptIds: queryForm.value.deptIds && queryForm.value.deptIds.length > 0 ? queryForm.value.deptIds.map((id) => String(id)) : undefined,
      // courierIds:
      //   queryForm.value.courierIds && queryForm.value.courierIds.length > 0 ? queryForm.value.courierIds.map((id) => String(id)) : undefined,
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize
    };
    const res = await getCommissionReportItemList(query);
    tableData.value = res.rows || [];
    pagination.value.total = res.total || 0;
  } catch (error) {
    console.error('获取明细列表失败:', error);
    proxy?.$modal.msgError('获取明细列表失败');
  } finally {
    loading.value = false;
  }
};

// 查询
const handleQuery = () => {
  pagination.value.pageNum = 1;
  getItemList();
};

// 重置
const resetQuery = () => {
  formRef.value?.resetFields();
  handleQuery();
};

// 分页
const onPagination = (val: any) => {
  pagination.value.pageNum = val.page;
  pagination.value.pageSize = val.limit;
  getItemList();
};

// 打开编辑弹层
const onToggleEditTc = (visible: boolean) => {
  dialogEdit.value.visible = visible;
};

const onEditCancel = () => {
  editFormRef.value?.resetFields();
  onToggleEditTc(false);
};

const onEditSave = async () => {
  await editFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        loading.value = true;
        const submitData: BizCommissionReportUpdateForm = {
          id: reportId.value,
          reportName: editForm.value.reportName,
          templateId: editForm.value.templateId!,
          startDate: editForm.value.dateRange[0],
          endDate: editForm.value.dateRange[1],
          remark: editForm.value.remark
        };
        await editCommissionReport(submitData);
        ElMessage.success('保存成功');
        onToggleEditTc(false);
        await getReportDetail();
        await getItemList();
      } catch (error) {
        console.error('保存失败:', error);
        proxy?.$modal.msgError('保存失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

// 添加扣款
const onAddDeduc = (row: BizCommissionReportItemVo) => {
  currentReportItem.value = row;
  deducForm.value = {
    note: '',
    amount: ''
  };
  dialogDeduc.value.visible = true;
};

const onDeducCancel = () => {
  deducFormRef.value?.resetFields();
  dialogDeduc.value.visible = false;
};

const onDeducSave = async () => {
  await deducFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        loading.value = true;
        const submitData = {
          reportItemId: currentReportItem.value?.id as number,
          reportId: reportId.value as number,
          summary: deducForm.value.note,
          amount: parseFloat(deducForm.value.amount as any),
          remark: ''
        };
        await addCommissionDeduction(submitData);
        ElMessage.success('添加成功');
        deducFormRef.value?.resetFields();
        dialogDeduc.value.visible = false;
        // 刷新明细列表
        await getItemList();
      } catch (error) {
        console.error('添加扣款失败:', error);
        proxy?.$modal.msgError('添加扣款失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

// 扣款明细
const onOpenDeductionDetail = async (row: BizCommissionReportItemVo) => {
  try {
    loading.value = true;
    const res = await getCommissionDeductionList({
      reportItemId: row.id as number,
      pageNum: deducDetailPagination.value.pageNum,
      pageSize: deducDetailPagination.value.pageSize
    });
    deductionDetailData.value = res.rows || [];
    deducDetailPagination.value.total = res.total || 0;
    deductionDetailTc.value.visible = true;
  } catch (error) {
    console.error('获取扣款明细失败:', error);
    proxy?.$modal.msgError('获取扣款明细失败');
  } finally {
    loading.value = false;
  }
};

const onDeleteDeducDetail = async (id: number | string | undefined) => {
  ElMessageBox.confirm('确定删除该扣款吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        loading.value = true;
        await deleteCommissionDeduction(id as number);
        ElMessage.success('删除成功');
        // 刷新扣款明细列表
        if (currentReportItem.value) {
          const res = await getCommissionDeductionList({
            reportItemId: currentReportItem.value.id as number,
            pageNum: deducDetailPagination.value.pageNum,
            pageSize: deducDetailPagination.value.pageSize
          });
          deductionDetailData.value = res.rows || [];
        }
      } catch (error) {
        console.error('删除扣款失败:', error);
        proxy?.$modal.msgError('删除扣款失败');
      } finally {
        loading.value = false;
      }
    })
    .catch(() => {
      // 取消
    });
};

const onCancelDeducDetail = () => {
  deductionDetailTc.value.visible = false;
};

const onDeducDetailPagination = async (val: any) => {
  deducDetailPagination.value.pageNum = val.page;
  deducDetailPagination.value.pageSize = val.limit;
  if (currentReportItem.value) {
    const res = await getCommissionDeductionList({
      reportItemId: currentReportItem.value.id as number,
      pageNum: deducDetailPagination.value.pageNum,
      pageSize: deducDetailPagination.value.pageSize
    });
    deductionDetailData.value = res.rows || [];
  }
};

const cancel = () => {
  router.back();
};

//打印工资报表
const print = () => {
  const hiPrint = proxy?.$hiPrint;
  console.log('查看打印--全局对象', hiPrint);
  console.log('表单数据', editForm.value);
  const printData = {
    reportName: editForm.value.reportName,
    table: editForm.value.items
  };
  const hiprintTemplate = new hiPrint.PrintTemplate({ template: wage_statistics_panels });
  hiprintTemplate.print(printData);
};

onMounted(async () => {
  reportId.value = route.query.id as string;
  if (reportId.value) {
    await getReportDetail();
    await getItemList();
  }
  await loadTemplateList();
  await getDepList();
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
  :deep(.el-table .el-table__header-wrapper .td-bg-white) {
    background-color: #fff !important;
  }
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
    height: 100vh;
    margin-top: 16px;
    padding: 16px;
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
:deep(.no-overflow-cell .el-tooltip) {
  white-space: normal; /* 恢复自动换行 */
  overflow: visible; /* 取消溢出隐藏 */
  text-overflow: unset; /* 取消省略号 */
  /* 可选：如果操作项多，允许单元格内换行 */
  line-height: 1.4;
  padding: 8px 0; /* 调整内边距，优化显示 */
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
.column-header {
  line-height: 1.2;
  .title {
    margin-bottom: 4px;
  }
}
.print-header {
  text-align: center;
  display: none;
}
@media print {
  .print-header {
    text-align: center;
    display: block;
  }
  :deep(.el-table__header-wrapper .el-table__header) {
    width: 100% !important;
  }
}
</style>
