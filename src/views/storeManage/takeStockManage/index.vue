<template>
  <div :class="['view-content', { 'no-padding': isIndexComponent }]">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto">
            <el-row :gutter="16">
              <el-col :span="6">
                <el-form-item label="盘点单号" prop="code">
                  <el-input v-model="queryParams.code" placeholder="请输入盘点单号" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="盘点人" prop="operator">
                  <el-select v-model="queryParams.operator" placeholder="请选择盘点人" clearable filterable @keyup.enter="handleQuery">
                    <el-option v-for="item in userList" :key="item.userId" :label="item.nickName" :value="item.userId" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6" v-if="!isIndexComponent">
                <el-form-item label="盘点状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                    <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item>
                  <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                  <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>
    <el-card shadow="never">
      <template #header v-if="!isIndexComponent">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleOperation(null, 'add')">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>

          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        v-loading="loading"
        show-overflow-tooltip
        border
        :data="checkList"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        style="height: 100vh"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="盘点单号" align="center" prop="code" />
        <el-table-column label="盘点人" align="center" prop="operatorName" />
        <el-table-column label="盘点范围" align="center" prop="scope">
          <template #default="{ row }">
            {{ row.scope === 1 ? '全部' : row.scope === 2 ? '指定仓库' : '' }}
          </template>
        </el-table-column>
        <el-table-column label="开始时间" align="center" prop="planStartTime" />
        <el-table-column label="盘点进度" align="center" prop="progressPercent" :formatter="(row) => row.progressPercent + '%'" />

        <el-table-column label="计划时间" align="center" prop="preparedTime" />
        <el-table-column label="盘点状态" align="center" prop="statusName" />
        <el-table-column label="审核状态" align="center" prop="auditStatusName" />
        <el-table-column label="完成时间" align="center" prop="endTime" />
        <el-table-column label="操作" align="left" fixed="right" width="260" class-name="small-padding fixed-width">
          <template #default="scope">
            <!--auditStatus: 审核状态：  0-待提交；1-待审核；2-审核成功；3-审核失败 -->
            <!-- 点击完成盘点后，审核状态会从待提交变成待审核 -->
            <!--status: 盘点状态：  0-申请盘库；1-盘库开始；2-盘库暂停；3-盘库完成;4-盘库取消 -->
            <el-tooltip content="详情" placement="top" v-if="scope.row.status == 3">
              <el-button link type="primary" @click="handleOperation(scope.row, 'detail')">详情</el-button>
            </el-tooltip>

            <el-tooltip content="编辑" placement="top" v-if="scope.row.status == 0">
              <el-button link type="primary" @click="handleOperation(scope.row, 'edit')">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="审核" placement="top" v-if="scope.row.auditStatus === 1">
              <el-button link type="primary" @click="handleOperation(scope.row, 'audit')">审核</el-button>
            </el-tooltip>
            <el-tooltip content="开始盘库" placement="top" v-if="scope.row.status !== 3 && scope.row.status !== 4">
              <el-button link type="success" @click="handleOperation(scope.row, 'start')">开始盘点</el-button>
            </el-tooltip>

            <el-tooltip content="取消任务" placement="top" v-if="scope.row.status === 0 || scope.row.status === 1 || scope.row.status === 4">
              <el-button link type="danger" @click="handleOperation(scope.row, 'cancel')">取消任务</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" :width="dialog.width" append-to-body @close="handleDialogClose">
      <el-form ref="dialogFormRef" :model="dialog.form" :rules="dialog.rules" label-width="auto" label-position="top">
        <!-- 新增编辑 -->
        <template v-if="dialog.type === 'add' || dialog.type === 'edit'">
          <el-row :gutter="20">
            <el-col :span="10">
              <el-form-item label="盘点人" prop="operator">
                <el-select v-model="dialog.form.operatorId" placeholder="请选择盘点人" clearable filterable style="width: 100%">
                  <el-option v-for="item in userList" :key="item.userId" :label="item.nickName" :value="item.userId" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="14">
              <el-form-item label="计划时间范围" prop="planTimeRange">
                <el-date-picker
                  v-model="planTimeRange"
                  type="datetimerange"
                  range-separator="~"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  format="YYYY-MM-DD HH:mm:ss"
                  style="width: 100%"
                  @change="handlePlanTimeChange"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="10">
              <el-form-item label="盘点范围" prop="scope">
                <el-radio-group v-model="dialog.form.scope">
                  <el-radio :value="1">全部</el-radio>
                  <el-radio :value="2">指定仓库/仓位</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="指定仓库/仓位" prop="positionIds" v-if="dialog.form.scope === 2">
                <el-tree-select
                  v-model="dialog.form.positionIds"
                  :data="warehouseTreeData"
                  multiple
                  clearable
                  check-strictly
                  show-checkbox
                  :render-after-expand="false"
                  placeholder="请选择仓库/仓位"
                  style="width: 100%"
                  node-key="id"
                  :props="{ label: 'name', children: 'positions' }"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 开始盘点 -->
        <template v-if="dialog.type === 'start'">
          <el-row :gutter="20">
            <el-col :span="20">
              <div class="radio-change">
                <!-- 盘点状态 0-未盘;1-正常，2-盘盈;3-盘亏 -->
                <el-radio-group fill="##579bfa" v-model="dialog.form.statusName" @change="handleStatusFilterChange">
                  <el-radio-button :label="`应盘(${dialog.table.total || 0})`" value="all" />
                  <el-radio-button :label="`已盘(${dialog.form.checked || 0})`" value="checked" />
                  <el-radio-button :label="`未盘(${dialog.form.unchecked || 0})`" value="unchecked" />
                </el-radio-group>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="24" class="pt-[16px]" align="middle">
            <span class="pl-[10px]">盘点进度:</span>
            <el-col :span="10"> <el-progress :percentage="dialog.form.progressPercent" :stroke-width="15" /> </el-col>
          </el-row>

          <el-table
            v-loading="dialog.loading"
            :data="dialog.table.list"
            ref="tableRef"
            class="mt-[16px]"
            show-overflow-tooltip
            style="width: 100%; height: 600px"
            row-key="id"
          >
            <el-table-column type="index" label="序号" align="center" width="80" />
            <el-table-column label="产品编号" align="center" prop="commodityCode" />
            <el-table-column label="产品名称" align="center" prop="commodityName" />
            <el-table-column label="规格" align="center" prop="spec" />
            <el-table-column label="计量单位" align="center" prop="unit" />
            <el-table-column label="存放位置" align="center" prop="warehouseName" />
            <el-table-column label="在仓数量" align="center" prop="stock" />
            <el-table-column label="盘点数量" align="center" prop="quantity">
              <template #default="{ row }">
                <el-input v-model.number="row.quantity" type="number" size="small" placeholder="请输入" @input="handleQuantityChange(row)" />
              </template>
            </el-table-column>
            <el-table-column label="盘点状态" align="center" prop="statusName"> </el-table-column>
            <el-table-column label="备注" align="center" prop="remark">
              <template #default="{ row }">
                <el-input v-model="row.remark" type="textarea" :rows="1" size="small" style="width: 120px" placeholder="请输入备注" />
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination">
            <pagination
              v-show="dialog.table.total > 0"
              :total="dialog.table.total"
              v-model:page="dialog.table.pageNum"
              v-model:limit="dialog.table.pageSize"
              @pagination="loadDialogItemList"
            />
          </div>
        </template>

        <!-- 详情/审核 -->
        <template v-if="dialog.type === 'detail' || dialog.type === 'audit'">
          <el-row :gutter="30">
            <el-col :span="8">
              <el-form-item label="盘点单号" prop="code">
                <el-input v-model="dialog.form.code" placeholder="请输入盘点单号" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="计划开始" prop="preparedTime">
                <el-input v-model="dialog.form.preparedTime" placeholder="请输入计划开始时间" disabled />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="实际开始" prop="startTime">
                <el-input v-model="dialog.form.startTime" placeholder="请输入实际开始时间" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30">
            <el-col :span="8">
              <el-form-item label="盘点范围" prop="scope">
                <el-input v-model="dialog.form.scope" placeholder="请输入盘点范围" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="指定仓库" prop="positionNames">
                <el-input v-model="dialog.form.positionNames" placeholder="" disabled />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24" align="middle">
            <el-col>
              <el-form-item label="盘点进度" prop="progressPercent">
                <el-progress class="w-[100%]" :percentage="dialog.form.progressPercent" :stroke-width="15" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24" style="margin: 16px 0" align="middle">
            <span>盘点任务: </span>
            <span style="color: #579bfa"> {{ currentRow.statusName }}</span>
          </el-row>

          <el-row :gutter="20" v-if="dialog.type === 'audit'">
            <el-col :span="20">
              <div class="radio-change">
                <!-- 盘点状态 0-未盘;1-正常，2-盘盈;3-盘亏 -->
                <el-radio-group fill="##579bfa" v-model="dialog.form.statusName" @change="handleCheckTypeFilterChange">
                  <el-radio-button :label="`应盘(${dialog.table.total || 0})`" value="all" />
                  <el-radio-button :label="`盘盈(${dialog.form.surplus || 0})`" value="surplus" />
                  <el-radio-button :label="`盘亏(${dialog.form.loss || 0})`" value="loss" />
                </el-radio-group>
              </div>
            </el-col>
          </el-row>

          <template v-if="currentRow.auditStatus === 2 && currentRow.status === 3">
            <el-tabs v-model="activeName" class="flex-1 header-tabs">
              <el-tab-pane label="盘点信息" name="stock"></el-tab-pane>
              <el-tab-pane label="审核信息" name="audit"></el-tab-pane>
            </el-tabs>
          </template>

          <template v-if="activeName === 'stock'">
            <el-row :gutter="30">
              <el-table
                v-loading="dialog.loading"
                :data="dialog.table.list"
                show-overflow-tooltip
                ref="tableRef"
                style="width: 100%; height: 500px"
                class="mt-[16px]"
                row-key="id"
              >
                <el-table-column type="index" label="序号" align="center" width="80" />
                <el-table-column label="产品编号" align="center" prop="commodityCode" />
                <el-table-column label="产品名称" align="center" prop="commodityName" />
                <el-table-column label="规格" align="center" prop="spec" />
                <el-table-column label="存放位置" align="center" prop="warehouseName" />
                <el-table-column label="在仓数量" align="center" prop="stock" />
                <el-table-column label="盘点数量" align="center" prop="quantity">
                  <template #default="{ row }">
                    <span :style="{ color: getQuantityColor(row.quantity, row.stock) }">
                      {{ row.quantity }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="备注" align="center" prop="remark" />
              </el-table>
              <div class="pagination">
                <pagination
                  v-show="dialog.table.total > 0"
                  :total="dialog.table.total"
                  v-model:page="dialog.table.pageNum"
                  v-model:limit="dialog.table.pageSize"
                  @pagination="loadDialogItemList"
                />
              </div>
            </el-row>
          </template>

          <!-- 审核信息列表 -->
          <template v-if="activeName === 'audit'">
            <el-table :data="auditInfoList" border style="width: 100%; height: 500px">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column label="操作" align="center">
                <template #default="scope">
                  {{ selectDictLabel(audit_info_status, scope.row.status) }}
                </template>
              </el-table-column>
              <el-table-column label="人员" align="center" prop="paaroverNameTranslation" />
              <el-table-column label="时间" align="center" prop="approvalTime" width="180" />
              <el-table-column label="审批意见" align="center" prop="approvalComment" show-overflow-tooltip />
            </el-table>
          </template>

          <el-row :gutter="30" type="flex" class="pt-[16px]" v-if="dialog.type === 'audit'">
            <el-col :span="6">
              <el-form-item label="审核结果" prop="auditResult">
                <el-radio-group v-model="dialog.form.auditResult">
                  <el-radio :value="true">通过</el-radio>
                  <el-radio :value="false">不通过</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="18">
              <el-form-item label="审核意见" prop="comment">
                <el-input v-model="dialog.form.auditRemark" type="textarea" :rows="3" placeholder="请输入审核意见" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">{{ dialog.type === 'detail' ? '关 闭' : '取 消' }}</el-button>
          <el-button @click="dialogSubmit('pause')" v-if="dialog.type === 'start'">暂停盘库</el-button>
          <el-button type="primary" :loading="dialog.loading" @click="dialogSubmit('completed')" v-if="dialog.type !== 'detail'">{{
            dialog.type === 'add' || dialog.type === 'edit' || dialog.type === 'audit' ? '保 存' : '完成盘点'
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Check" lang="ts">
import {
  getTakeStock,
  takeStockAdd,
  takeStockDetail,
  takeStockUpdate,
  takeStockItem,
  takeStockStart,
  takeStockInventory,
  takeStockCompleted,
  takeStockPause,
  takeStockCancel
} from '@/api/storeManage/takeStockManage/index';
import { takeStockQuery, takeStockVO, takeStockForm, InventoryOrderItemVo } from '@/api/storeManage/takeStockManage/types';
import { getWarehouseTreeList } from '@/api/storeManage/warehouseManage/index';
import { listUserByRole, listUserByDeptId } from '@/api/system/user';
import type { UserVO } from '@/api/system/user/types';
import { processTaskApprove, processTaskReject, processTaskAuditinfo } from '@/api/system/processManage/index';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, order_status, gas_usage, audit_info_status } = toRefs(
  proxy?.useDict('order_goods_status', 'order_status', 'gas_usage', 'audit_info_status')
);
import { selectDictLabel } from '@/utils/ruoyi';

const route = useRoute();
const currentRow = ref<takeStockVO>();
const checkList = ref<takeStockVO[]>([]);

const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const activeName = ref('stock');

const auditInfoList = ref<any[]>([]);

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

// 下拉选项数据
const statusOptions = ref<{ value: string; label: string }[]>([
  { value: '0', label: '申请盘库' },
  { value: '1', label: '盘库开始' },
  { value: '2', label: '盘库暂停' },
  { value: '3', label: '盘库完成' },
  { value: '4', label: '盘库取消' }
]);

// 仓库树形数据
const warehouseTreeData = ref<any[]>([]);

// 用户列表
const userList = ref<UserVO[]>([]);

const dialogForm = reactive({
  id: undefined, // 盘点单ID
  operator: undefined, // 盘点人Id-查询
  operatorId: null, //盘点人-新增/编辑
  operatorName: '', // 盘点人名称
  preparedTime: '', // 计划日期
  planStartTime: '', // 盘点计划开始时间
  planEndTime: '', // 盘点计划结束时间
  scope: 0, // 盘点范围类型 0-全部 1-指定位置
  locations: [], // 仓库/仓位
  positionIds: [] as any[], // 指定位置Ids（用于前端显示）
  positionNames: '', // 指定位置名称
  code: '', // 盘点单号
  startTime: '', // 实际开始
  endTime: '', // 实际结束
  progress: 0, // 盘点进度数量
  progressPercent: 0, // 盘点进度百分比
  status: undefined, // 盘点状态筛选
  auditResult: true, // 审核结果
  total: 0, //盘点总数
  statusName: 'all'
});

// 计划时间范围
const planTimeRange = ref<[string, string] | null>(null);

const dialog = reactive<DialogConfig<takeStockForm>>({
  visible: false,
  loading: false,
  width: '60%',
  type: '',
  title: '',
  form: { ...dialogForm },
  table: {
    list: [],
    total: 0,
    pageNum: 1,
    pageSize: 30
  },
  statusCounts: {
    checked: 0,
    unchecked: 0
  },
  checkTypeCounts: {
    normal: 0,
    surplus: 0,
    loss: 0
  },
  rules: {
    operatorId: [{ required: true, message: '请输入盘点人', trigger: 'blur' }],
    auditResult: [
      {
        required: true,
        message: '请选择审核结果',
        trigger: 'change'
      }
    ],
    planTimeRange: [
      {
        required: true,
        validator: (rule: any, value: any, callback: any) => {
          if (!planTimeRange.value || planTimeRange.value.length !== 2) {
            callback(new Error('请选择计划时间范围'));
          } else {
            callback();
          }
        },
        trigger: 'change'
      }
    ],
    scope: [{ required: true, message: '请选择盘点范围', trigger: 'change' }],
    positionIds: [
      {
        required: true,
        validator: (rule: any, value: any, callback: any) => {
          if (dialog.form.scope === 2 && !value) {
            callback(new Error('请选择指定仓库'));
          } else {
            callback();
          }
        },
        trigger: 'change'
      }
    ]
  }
});

const queryFormRef = ref<ElFormInstance>();
const dialogFormRef = ref<ElFormInstance>();

const initQueryParams: takeStockQuery = {
  pageNum: 1,
  pageSize: 30,
  code: '',
  operator: '',
  status: ''
};

const data = reactive({
  queryParams: { ...initQueryParams }
});

const { queryParams } = toRefs(data);

const handleRowClick = (row: takeStockVO) => {
  console.log('当前行数据：', row);
  currentRow.value = row;
};

/** 查询盘库列表 */
const getList = async () => {
  loading.value = true;
  try {
    loading.value = true;
    const res = await getTakeStock(queryParams.value);
    checkList.value = (res as any).rows || [];
    console.log('主表格-盘库列表：', checkList.value);
    total.value = (res as any).total || 0;
    loading.value = false;
  } catch (error) {
    console.error('获取盘库列表失败:', error);
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.componentData,
  async (newVal) => {
    if (!newVal?.queryParams) return;
    queryParams.value = {
      ...queryParams.value,
      ...newVal.queryParams,
      pageNum: 1
    };

    await getList();
  },
  { immediate: true, deep: true }
);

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
const handleSelectionChange = (selection: takeStockVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleOperation = async (row: takeStockVO, type: string) => {
  dialog.type = type;
  activeName.value = 'stock';
  resetDialogForm();
  // 加载详情数据
  await loadDetailData(row);
  // 加载明细列表
  await loadDialogItemList();
  if (type === 'add') {
    dialog.width = '50%';
    dialog.title = '新增盘库';
    dialog.visible = true;
  } else if (type === 'start') {
    dialog.title = '开始盘点';
    //申请(开始)盘库和暂停盘库都需要进行启动盘库
    if (row.status === 0 || row.status === 2) {
      await takeStockStart(row.id);
    }
    dialog.width = '70%';
    dialog.visible = true;
  } else if (type === 'detail') {
    //审核完成加载审核信息
    if (row.auditStatus === 2 && row.status === 3) {
      await getAuditInfo(row.auditInstanceId);
    }
    dialog.title = '盘点详情';
    dialog.width = '70%';
    dialog.visible = true;
  } else if (type === 'edit') {
    dialog.title = '编辑盘库';
    dialog.width = '50%';
    await handleUpdate(row);
    dialog.visible = true;
  } else if (type === 'cancel') {
    await proxy?.$modal.confirm('是否确认取消任务？');
    await takeStockCancel(row.id);
    proxy?.$modal?.msgSuccess('取消任务成功');
  } else if (type === 'audit') {
    dialog.title = '审核';
    dialog.width = '70%';
    console.log('审核流程');
    dialog.visible = true;
  }
  await getList();
};

/** 重置对话框表单 */
const resetDialogForm = () => {
  dialog.form = { ...dialogForm };
  planTimeRange.value = null;
  nextTick(() => {
    dialogFormRef.value?.clearValidate();
  });
};

/** 对话框关闭回调 */
const handleDialogClose = () => {
  resetDialogForm();
};

/** 加载详情数据 */
const loadDetailData = async (row: takeStockVO) => {
  if (!row?.id) return;
  try {
    dialog.loading = true;
    // 先加载仓库数据
    await loadWarehouseInventory();

    const res = await takeStockDetail(row.id);
    console.log('详情数据返回', res);
    const detail = (res as any).data;
    // 转换后端返回的locations为前端需要的positionIds
    let positionIds: any[] = [];
    if (detail.scope === 2 && detail.locations) {
      positionIds = transformLocationsToPositionIds(detail.locations);
    }

    // 填充表单数据
    dialog.form = {
      ...res.data,
      operatorId: detail.operatorId,
      operatorName: detail.operatorName,
      planStartTime: detail.planStartTime,
      planEndTime: detail.planEndTime,
      // 处理范围
      scope: detail.scope === 1 ? '全部' : detail.scope === 2 ? '指定仓库' : '',
      // 处理仓库名称
      positionIds: positionIds,
      positionNames: detail.locationNames?.join('、') || '',
      preparedTime: detail.preparedTime,
      auditResult: true
    };

    // 设置计划时间范围
    if (detail.planStartTime && detail.planEndTime) {
      planTimeRange.value = [detail.planStartTime, detail.planEndTime];
    }

    console.log('详情数据返回', dialog.form);
  } catch (error) {
    console.error('加载详情数据失败:', error);
    proxy?.$modal?.msgError('加载详情失败');
  } finally {
    dialog.loading = false;
  }
};

/** 修改按钮操作 */
const handleUpdate = async (row?: takeStockVO) => {
  if (!row?.id) return;

  try {
    dialog.loading = true;

    // 先加载仓库数据，确保树形数据已加载
    await loadWarehouseInventory();

    // 获取详情数据
    const res = await takeStockDetail(row.id);
    console.log('详细信息返回---', res);
    const detail = (res as any).data;

    // 转换后端返回的locations为前端需要的positionIds
    let positionIds: any[] = [];
    if (detail.scope === 2 && detail.locations) {
      positionIds = transformLocationsToPositionIds(detail.locations);
    }

    // 填充表单数据
    dialog.form = {
      ...dialog.form,
      id: detail.id,
      operatorId: detail.operatorId,
      operatorName: detail.operatorName,
      planStartTime: detail.planStartTime,
      planEndTime: detail.planEndTime,
      scope: detail.scope,
      positionIds: positionIds,
      positionNames: detail.positionNames,
      preparedTime: detail.preparedTime
    };

    // 设置计划时间范围
    if (detail.planStartTime && detail.planEndTime) {
      planTimeRange.value = [detail.planStartTime, detail.planEndTime];
    }

    dialog.loading = false;
  } catch (error) {
    console.error('获取盘库详情失败:', error);
    proxy?.$modal?.msgError('获取详情失败');
    dialog.visible = false;
    dialog.loading = false;
  }
};

/** 删除按钮操作 */
const handleDelete = async (row?: takeStockVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除盘库编号为"' + _ids + '"的数据项？');
  proxy?.$modal.msgSuccess('删除成功');
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'check/export',
    {
      ...queryParams.value
    },
    `check_${new Date().getTime()}.xlsx`
  );
};

/** 转换选中的仓库/仓位为后端需要的格式 */
const transformPositionsToLocations = (selectedIds: any[]) => {
  if (!selectedIds || selectedIds.length === 0) return [];

  const locationsMap = new Map();

  selectedIds.forEach((id) => {
    // 遍历仓库树找到对应的仓库和仓位
    warehouseTreeData.value.forEach((warehouse) => {
      // 检查是否选中了仓库本身
      if (warehouse.id === id) {
        if (!locationsMap.has(warehouse.id)) {
          locationsMap.set(warehouse.id, {
            id: warehouse.id,
            positions: []
          });
        }
      }

      // 检查是否选中了仓位
      if (warehouse.positions) {
        warehouse.positions.forEach((position: any) => {
          if (position.id === id) {
            if (!locationsMap.has(warehouse.id)) {
              locationsMap.set(warehouse.id, {
                id: warehouse.id,
                positions: []
              });
            }
            locationsMap.get(warehouse.id).positions.push(position.id);
          }
        });
      }
    });
  });

  return Array.from(locationsMap.values());
};

/** 转换后端返回的locations为前端需要的positionIds */
const transformLocationsToPositionIds = (locations: any[]) => {
  if (!locations || locations.length === 0) return [];

  const positionIds: any[] = [];

  locations.forEach((location) => {
    // 如果有仓位，添加仓位ID
    if (location.positions && location.positions.length > 0) {
      positionIds.push(...location.positions);
    } else {
      // 如果没有仓位，添加仓库ID
      positionIds.push(location.id);
    }
  });

  return positionIds;
};

/** 对话框提交 */
const dialogSubmit = async (type: string) => {
  if (dialog.type === 'add' || dialog.type === 'edit') {
    try {
      await dialogFormRef.value.validate();
      // 构建提交数据
      const submitData: any = {
        operatorId: dialog.form.operatorId,
        planStartTime: dialog.form.planStartTime,
        planEndTime: dialog.form.planEndTime,
        scope: dialog.form.scope
      };
      // 如果是指定仓库/仓位，转换数据格式
      if (dialog.form.scope === 2) {
        submitData.locations = transformPositionsToLocations(dialog.form.positionIds);
      }
      // 如果是编辑，添加id
      if (dialog.type === 'edit') {
        submitData.id = dialog.form.id;
      }

      dialog.loading = true;
      if (dialog.type === 'add') {
        await takeStockAdd(submitData);
        proxy?.$modal?.msgSuccess('新增成功');
      } else {
        await takeStockUpdate(submitData);
        proxy?.$modal?.msgSuccess('修改成功');
      }

      dialog.visible = false;
    } catch (error: any) {
      if (error !== false) {
        console.error(`${dialog.type === 'add' ? '新增' : '修改'}盘点失败:`, error);
        proxy?.$modal?.msgError(error.message || `${dialog.type === 'add' ? '新增' : '修改'}失败`);
      }
    } finally {
      dialog.loading = false;
    }
  } else if (dialog.type === 'start') {
    //完成与暂停
    if (type === 'completed') {
      // 盘点进度未到100%就完成盘点时提示
      if (dialog.form.progressPercent < 100) {
        await proxy?.$modal.confirm('当前还有产品未盘，是否确认完成盘点，未盘的产品将默认为盘点正常，其余盈亏处理将对应生成出库单、入库单？');
      }
      // 完成盘点逻辑
      await takeStockCompleted(dialog.form.id);
      proxy?.$modal?.msgSuccess('盘点完成');
      console.log('盘点完成执行--------');
    } else {
      // 暂停盘点逻辑
      await proxy?.$modal.confirm('是否确认暂停盘点，库存的盈亏处理将在完成盘点后进行？');
      await takeStockPause(dialog.form.id);
      proxy?.$modal?.msgSuccess('暂停成功');
    }
    dialog.visible = false;
  } else if (dialog.type == 'audit') {
    console.log('审核提交', dialog.form);
    await dialogFormRef.value.validate();
    // 审核操作
    const params = {
      id: currentRow.value.pendingApprovalTaskId,
      comment: dialog.form.auditRemark
    };
    dialog.form.auditResult ? await processTaskApprove(params) : await processTaskReject(params);
    proxy?.$modal.msgSuccess('审核成功');
    dialog.visible = false;
  }
  await getList();
};

/** 加载仓库树形数据 */
const loadWarehouseInventory = async () => {
  try {
    const res = await getWarehouseTreeList();
    const data = (res as any).data || [];
    // 转换数据结构，确保树形结构正确
    warehouseTreeData.value = data.map((warehouse: any) => ({
      id: warehouse.id,
      name: warehouse.name,
      code: warehouse.code,
      positions:
        warehouse.positions?.map((position: any) => ({
          id: position.id,
          name: position.name,
          code: position.code,
          warehouseId: position.warehouseId,
          location: position.location
        })) || []
    }));
    console.log('加载仓库树形数据成功:', warehouseTreeData.value);
  } catch (error) {
    console.error('加载仓库树形数据失败:', error);
    warehouseTreeData.value = [];
  }
};

/** 加载用户列表 */
const loadUserList = async () => {
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    userList.value = (res as any).rows || [];
    console.log('加载用户列表成功:', userList.value);
  } catch (error) {
    console.error('加载用户列表失败:', error);
    userList.value = [];
  }
};

/** 处理计划时间范围变化 */
const handlePlanTimeChange = (value: [string, string] | null) => {
  if (value && value.length === 2) {
    dialog.form.planStartTime = value[0];
    dialog.form.planEndTime = value[1];
  } else {
    dialog.form.planStartTime = '';
    dialog.form.planEndTime = '';
  }
  // 触发表单验证
  nextTick(() => {
    dialogFormRef.value?.validateField('planTimeRange');
  });
};

/** 监听仓库选择变化 */
watch(
  () => dialog.form.scope,
  () => {
    if (dialog.form.scope === 2) {
      loadWarehouseInventory();
    }
  }
);

/** 加载弹窗明细列表 */
const loadDialogItemList = async () => {
  if (!dialog.form.id) return;
  try {
    dialog.loading = true;
    const params: any = {
      pageNum: dialog.table.pageNum,
      pageSize: dialog.table.pageSize
    };
    // 盘点状态 0-未盘;1-正常，2-盘盈;3-盘亏
    switch (dialog.form.statusName) {
      case 'all': //全部
        params.status = '';
        break;
      case 'checked': //已盘
        params.status = 1;
        break;
      case 'unchecked': //未盘
        params.status = 0;
        break;
      case 'surplus': //盘盈
        params.status = 2;
        break;
      case 'loss': //盘亏
        params.status = 3;
        break;
      default:
        break;
    }
    const res = await takeStockItem(dialog.form.id, params);
    console.log('获取盘点明细列表-222', res);
    dialog.table.list = (res as any).rows || [];
    dialog.table.total = (res as any).total || 0;

    // 更新统计数据
    await loadItemStatistics();
  } catch (error) {
    console.error('加载明细列表失败:', error);
    proxy?.$modal?.msgError('加载明细列表失败');
    dialog.table.list = [];
    dialog.table.total = 0;
  } finally {
    dialog.loading = false;
  }
};

/** 加载明细统计数据 */
const loadItemStatistics = async () => {
  if (!dialog.form.id) return;

  try {
    // 获取已盘/未盘统计
    if (dialog.type === 'start') {
      const checkedRes = await takeStockItem(dialog.form.id, { status: 1, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize });
      const uncheckedRes = await takeStockItem(dialog.form.id, { status: 0, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize });

      dialog.form.checked = (checkedRes as any).total || 0; //已盘
      dialog.form.unchecked = (uncheckedRes as any).total || 0; //未盘
    }

    // 获取盘点类型统计
    if (dialog.type === 'audit') {
      const surplusRes = await takeStockItem(dialog.form.id, { status: 2, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize });
      const lossRes = await takeStockItem(dialog.form.id, { status: 3, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize });
      dialog.form.surplus = (surplusRes as any).total || 0; //盘盈
      dialog.form.loss = (lossRes as any).total || 0; //盘亏
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

/** 处理状态筛选变化 */
const handleStatusFilterChange = () => {
  dialog.table.pageNum = 1;
  loadDialogItemList();
};

/** 处理盘点类型筛选变化 */
const handleCheckTypeFilterChange = () => {
  dialog.table.pageNum = 1;
  loadDialogItemList();
};

// 防抖定时器映射
const debounceTimers = new Map<number, NodeJS.Timeout>();

/** 处理盘点数量变化 */
const handleQuantityChange = async (row: any) => {
  // 清除之前的定时器
  if (debounceTimers.has(row.id)) {
    clearTimeout(debounceTimers.get(row.id)!);
  }
  // 设置新的防抖定时器
  const timer = setTimeout(async () => {
    try {
      const submitData = {
        id: row.id,
        quantity: row.quantity,
        remark: row.remark || ''
      };
      await takeStockInventory(submitData);
      // 更新成功后刷新列表
      await loadDialogItemList();
      //更新表单进度
      await proxy?.$modal?.msgSuccess('盘点数量更新成功');
    } catch (error) {
      console.error('更新盘点数量失败:', error);
      proxy?.$modal?.msgError('更新盘点数量失败');
    } finally {
      debounceTimers.delete(row.id);
    }
  }, 800); // 800ms 防抖延迟
  debounceTimers.set(row.id, timer);
};

/** 获取审核信息 */
const getAuditInfo = async (auditInstanceId: string) => {
  try {
    const res = await processTaskAuditinfo(auditInstanceId);
    auditInfoList.value = (res as any).data || [];
  } catch (error) {
    console.error('获取审核信息失败:', error);
    auditInfoList.value = [];
  }
};

const getQuantityColor = (quantity: number, stock: number) => {
  if (quantity > stock) {
    return 'green';
  } else if (quantity < stock) {
    return 'red';
  } else {
    return 'black';
  }
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

onMounted(() => {
  if (route.query.pendingMyApproval) queryParams.value.pendingMyApproval = route.query.pendingMyApproval === 'true';
  getList();
  loadUserList();
});
</script>

<style scoped lang="scss">
.view-content {
  height: 100%;
  padding: 16px;
  background: #f7f7f7;
}

:deep(.radio-change) {
  .el-radio-button__inner {
    border-radius: 20px;
    min-width: 80px;
  }
}
.no-padding {
  padding: 0;
}
.pagination {
  width: 100%;
}
</style>
