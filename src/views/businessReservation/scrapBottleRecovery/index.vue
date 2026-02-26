<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户编号" prop="customerNo">
              <el-input v-model="queryParams.customerNo" placeholder="请输入客户编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户姓名" prop="householderName">
              <el-input v-model="queryParams.householderName" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="contactMobile">
              <el-input v-model="queryParams.contactMobile" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位名称" prop="companyName">
              <el-input v-model="queryParams.companyName" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="单位代码名称" prop="creditCode">
              <el-input v-model="queryParams.creditCode" placeholder="请输入" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="审核状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option v-for="item in account_close_status" :key="item.value" :label="item.label" :value="item.value" />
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
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        style="height: 100vh"
        v-loading="loading"
        border
        :data="scrapBottleList"
        show-overflow-tooltip
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="客户编号" align="center" prop="customerNo" />
        <el-table-column label="姓名" align="center" prop="householderName" />
        <el-table-column label="手机号" align="center" prop="contactMobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="详细地址" align="center" prop="addressDetail" />
        <el-table-column label="单位" align="center" prop="companyName" />
        <el-table-column label="单位代码" align="center" prop="creditCode" />
        <el-table-column label="用途" align="center" prop="gasUsageName"> </el-table-column>
        <el-table-column label="旧瓶数量" align="center" prop="oldBottleQuantity" />
        <!-- <template #default="scope">
            {{ selectDictLabel(gas_usage, scope.row.gasUsage) }}
          </template> -->
        <el-table-column label="所属供应站" align="center" prop="shopName" width="100" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <span>{{ selectDictLabel(account_close_status, scope.row.status) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="处理人员" align="center" prop="handlerName" />
        <el-table-column label="工单号" align="center" prop="orderNo" />
        <el-table-column label="操作" align="left" fixed="right" width="240" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="回收清单" placement="top">
              <el-button link type="primary" @click="handleOperation(scope.row, 'list')">回收清单</el-button>
            </el-tooltip>
            <el-tooltip content="回收凭证" placement="top" v-if="scope.row.customerSignFile">
              <el-button link type="primary" @click="handleOperation(scope.row, 'voucher')">回收凭证</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 回收清单对话框 -->
    <el-dialog title="回收清单" v-model="dialog.visible" width="70%" append-to-body>
      <el-table :data="dialog.table.list" border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="气瓶编号" prop="cylinderNo" align="center" />
        <el-table-column label="气瓶规格" prop="cylinderSpec" align="center" />
        <el-table-column label="生产年月" prop="manufactureMonth" align="center" />
        <el-table-column label="产权单位" prop="ownershipUnit" align="center" />
        <el-table-column label="回收单价(元)" prop="recyclePrice" align="center" />
        <el-table-column label="备注" prop="remark" align="center" />
      </el-table>
      <div class="summary-info" style="margin-top: 20px; padding: 15px; background-color: #f5f5f5">
        <el-row :gutter="20">
          <el-col :span="8">
            <span>旧瓶总数量：</span>
            <strong>{{ recyclingListSummary.oldBottleQuantity }}</strong>
          </el-col>
          <el-col :span="8">
            <span>回收总金额：</span>
            <strong>{{ recyclingListSummary.totalRecycleAmount }} 元</strong>
          </el-col>
          <el-col :span="8">
            <span>客户收款状态：</span>
            <strong>{{ recyclingListSummary.customerPayStatus === 0 ? '未收款' : '已收款' }}</strong>
          </el-col>
        </el-row>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ScrapBottleRecovery" lang="ts">
import { getScrapBottleRecoveryList, getReviewStatusOptions, getScrapBottleRecovery } from '@/api/businessReservation/scrapBottleRecovery/index';
import { ScrapBottleRecoveryForm, ScrapBottleRecoveryQuery, ScrapBottleRecoveryVO } from '@/api/businessReservation/scrapBottleRecovery/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, account_close_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'account_close_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';
import { listByIds } from '@/api/system/oss';

// 定义废瓶回收项的类型
interface ScrapBottleItem {
  id: string;
  recordId: string;
  cylinderNo: string;
  cylinderSpec: string;
  manufactureMonth: string;
  ownershipUnit: string;
  recyclePrice: string;
  remark: string | null;
}

const scrapBottleList = ref<ScrapBottleRecoveryVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 下拉选项数据
const reviewStatusOptions = ref<{ value: string; label: string }[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initFormData: ScrapBottleRecoveryForm = {
  id: undefined,
  addressDetail: '',
  businessLicenseUrl: '',
  cityCode: '',
  cityName: '',
  companyName: '',
  contactMobile: '',
  creditCode: '',
  customerId: undefined,
  customerNo: '',
  customerPayStatus: undefined,
  customerSignFile: '',
  districtCode: '',
  districtName: '',
  floor: '',
  gasUsage: undefined,
  handlerId: undefined,
  handlerName: '',
  handlerSignFile: '',
  householderName: '',
  idCardNo: '',
  landlinePhone: '',
  latitude: undefined,
  legalPersonName: '',
  longitude: undefined,
  oldBottleQuantity: undefined,
  payQrCodeUrl: '',
  remark: '',
  shopId: undefined,
  status: undefined,
  streetCode: '',
  streetName: '',
  totalRecycleAmount: '',
  villageCode: '',
  villageName: ''
};

const data = reactive<PageData<ScrapBottleRecoveryForm, ScrapBottleRecoveryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    customerNo: '',
    householderName: '',
    contactMobile: '',
    companyName: '',
    status: ''
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  loading: false,
  visible: false,
  title: '回收清单',
  table: {
    list: [],
    total: 0,
    pageNum: 1,
    pageSize: 30
  }
});

// 回收清单汇总信息
const recyclingListSummary = ref({
  oldBottleQuantity: 0,
  totalRecycleAmount: '0.00',
  customerPayStatus: 0
});

/** 查询废瓶回收列表 */
const getList = async () => {
  loading.value = true;
  const res = await getScrapBottleRecoveryList(queryParams.value);
  scrapBottleList.value = (res.rows || []).map((item) => {
    return {
      ...item,
      shopName: item.shop?.shopName,
      handlerName: item.workOrder?.handlerName,
      orderNo: item.workOrder?.orderNo
    };
  });

  total.value = res.total;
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
  handleQuery();
};

// 多选框选中数据
const handleSelectionChange = (selection: ScrapBottleRecoveryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 删除按钮操作 */
const handleDelete = async (row?: ScrapBottleRecoveryVO) => {
  console.log('删除废瓶回收记录', row);
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'scrapBottleRecovery/export',
    {
      ...queryParams.value
    },
    `scrapBottleRecovery_${new Date().getTime()}.xlsx`
  );
};

const handleOperation = async (row: ScrapBottleRecoveryVO, type: string) => {
  if (type === 'list') {
    const { data } = await getScrapBottleRecovery(row.id);
    // 设置回收项列表
    dialog.value.table.list = data.items || [];
    // 设置汇总信息
    recyclingListSummary.value = {
      oldBottleQuantity: data.oldBottleQuantity || 0,
      totalRecycleAmount: data.totalRecycleAmount || '0.00',
      customerPayStatus: data.customerPayStatus || 0
    };
    // 显示对话框
    dialog.value.visible = true;
  } else {
    if (row.recycleReceiptFile) {
      window.open(row.recycleReceiptFile, '_blank');
    }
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
