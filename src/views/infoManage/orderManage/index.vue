<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto">
            <el-row :gutter="12" align="middle" style="flex-wrap: nowrap">
              <el-col :span="5">
                <el-form-item label="所属公司/门店" prop="shopId">
                  <el-select
                    v-model="queryParams.shopId"
                    placeholder="请选择所属公司/门店"
                    clearable
                    filterable
                    style="width: 100%"
                    @change="handleShopChange"
                  >
                    <el-option v-for="item in shopList" :key="item.deptId" :label="item.deptName" :value="item.deptId" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="5">
                <el-form-item label="送气工" prop="courierId">
                  <el-select v-model="queryParams.courierId" placeholder="请选择送气工" clearable filterable style="width: 100%">
                    <el-option v-for="item in courierList" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="5">
                <el-form-item label="下单方式" prop="orderSource">
                  <el-select v-model="queryParams.orderSource" placeholder="请选择下单方式" clearable style="width: 100%">
                    <el-option label="电脑" :value="1" />
                    <el-option label="手机" :value="2" />
                    <el-option label="微信" :value="3" />
                    <el-option label="自助柜" :value="4" />
                    <el-option label="自助下单" :value="5" />
                    <el-option label="二维码下单" :value="6" />
                    <el-option label="微信小程序" :value="7" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="5">
                <el-form-item label="订单状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="请选择订单状态" clearable style="width: 100%">
                    <el-option label="已下单" :value="1" />
                    <el-option label="派单" :value="2" />
                    <el-option label="已完成" :value="3" />
                    <el-option label="已取消" :value="4" />
                  </el-select>
                </el-form-item>
              </el-col>

              <!-- <el-col :span="4">
                <el-form-item label="取消订单审核状态" prop="cancelAuditStatus">
                  <el-select v-model="queryParams.cancelAuditStatus" placeholder="请选择取消订单审核状态" clearable style="width: 100%">
                    <el-option v-for="item in cancelAuditStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                  <el-input v-model="queryParams.cancelAuditStatus" placeholder="请输入" clearable />
                </el-form-item>
              </el-col> -->
              <el-col :span="5">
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
      <template #header>
        <div class="flex items-center justify-between">
          <el-tabs v-model="activeName" class="flex-1 header-tabs" @tab-change="tabChange">
            <el-tab-pane label="气瓶订单" name="gas"></el-tab-pane>
            <el-tab-pane label="配件订单" name="parts"></el-tab-pane>
          </el-tabs>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </div>
      </template>

      <div v-show="activeName === 'gas'">
        <el-table style="height: 100vh" v-loading="loading" :data="orderList" show-overflow-tooltip border @selection-change="handleSelectionChange">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="客户编号" align="center" prop="customerAddressCode" />
          <el-table-column label="客户姓名" align="center" prop="contact" />
          <el-table-column label="客户手机" align="center" prop="phone" />
          <el-table-column label="市区街道" align="center" prop="cityName" />
          <el-table-column label="客户地址" align="center" prop="address" width="110">
            <template #default="scope">
              {{ scope.row.address + (scope.row?.houseNumber ? ' 门牌号:' + scope.row.houseNumber : '') }}
            </template>
          </el-table-column>
          <el-table-column label="身份证号" align="center" prop="identityNumber" />
          <el-table-column label="用途" align="center" prop="usageType" width="110">
            <template #default="scope">
              {{ scope.row.usageTypeName || '-' }}
            </template>
          </el-table-column>

          <el-table-column label="派送人员" align="center" prop="courierName" />
          <el-table-column label="评价" align="center" prop="feedback.content" />
          <el-table-column label="自动派单状态" align="center" prop="autoDispatch" width="110">
            <template #default="scope">
              {{ scope.row.autoDispatch ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="钢瓶编号" align="center" prop="fullBottleCodes" />
          <el-table-column label="更换胶管" align="center" prop="welfare.replaceHose">
            <template #default="scope">
              {{ scope.row.welfare?.replaceHose ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="更换减压阀" align="center" prop="welfare.replaceValve" width="110">
            <template #default="scope">
              {{ scope.row.welfare?.replaceValve ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" prop="remark" />
          <el-table-column label="下单时间" align="center" prop="orderTime" />
          <el-table-column label="下单方式" align="center" prop="orderSource">
            <template #default="scope">
              {{ getOrderSourceText(scope.row.orderSource) }}
            </template>
          </el-table-column>
          <el-table-column label="提货方式" align="center" prop="deliveryMethod" />
          <el-table-column label="支付状态" align="center" prop="paymentStatus">
            <template #default="scope">
              {{ scope.row.paymentStatus ? '成功' : '失败' }}
            </template>
          </el-table-column>

          <el-table-column label="订单状态" align="center" prop="statusName" />
          <el-table-column label="是否核销" align="center" prop="invoiceStatus">
            <template #default="scope">
              {{ scope.row.invoiceStatus ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="定位地址" align="center" prop="address" />
          <el-table-column label="定位距离" align="center" width="90">
            <!-- 小于 1km 显示米，大于等于 1km 显示公里 -->
            <template #default="{ row }">
              <span v-if="row.courierDistanceKm != null">
                <template v-if="row.courierDistanceKm < 1"> {{ Math.round(row.courierDistanceKm * 1000) }} 米 </template>
                <template v-else> {{ row.courierDistanceKm.toFixed(2) }} 公里 </template>
              </span>
              <span v-else>-</span>
            </template>
          </el-table-column>

          <el-table-column label="所属区域" align="center" prop="districtName" />
          <el-table-column label="所属门店" align="center" prop="shopName" width="140" />
          <!-- <el-table-column label="取消审核状态" align="center" prop="cancelAuditStatus" width="110" /> -->
          <!-- <el-table-column label="取消备注" align="center" prop="cancelReason" /> -->
        </el-table>
        <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
      </div>

      <div v-show="activeName === 'parts'">
        <el-table style="height: 100vh" v-loading="loading" show-overflow-tooltip :data="orderList" border @selection-change="handleSelectionChange">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <!-- 只有配件订单且订单内容为非气瓶相关的才会有工单号-->
          <el-table-column label="工单号" align="center" prop="workOrderNo" />
          <el-table-column label="客户编号" align="center" prop="customerAddressCode" />
          <el-table-column label="客户姓名" align="center" prop="contact" />
          <el-table-column label="客户手机" align="center" prop="phone" />
          <el-table-column label="市区街道" align="center" prop="cityName" />
          <el-table-column label="客户地址" align="center" prop="address" width="110">
            <template #default="scope">
              {{ scope.row.address + (scope.row?.houseNumber ? ' 门牌号: ' + scope.row.houseNumber : '') }}
            </template>
          </el-table-column>
          <el-table-column label="身份证号" align="center" prop="identityNumber" />
          <el-table-column label="用途" align="center" prop="usageType" width="110">
            <template #default="scope">
              {{ scope.row.usageTypeName || '-' }}
            </template>
          </el-table-column>

          <el-table-column label="派送人员" align="center" prop="courierName" />
          <el-table-column label="用户评价" align="center" prop="feedback.content" />
          <el-table-column label="自动派单状态" align="center" prop="autoDispatch" width="110">
            <template #default="scope">
              {{ scope.row.autoDispatch ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" prop="remark" />
          <el-table-column label="下单时间" align="center" prop="orderTime" />
          <el-table-column label="下单方式" align="center" prop="orderSource">
            <template #default="scope">
              {{ getOrderSourceText(scope.row.orderSource) }}
            </template>
          </el-table-column>
          <el-table-column label="提货方式" align="center" prop="deliveryMethod" />
          <el-table-column label="支付状态" align="center" prop="paymentStatus">
            <template #default="scope">
              {{ scope.row.paymentStatus ? '成功' : '失败' }}
            </template>
          </el-table-column>
          <el-table-column label="订单状态" align="center" prop="statusName"> </el-table-column>
          <el-table-column label="定位地址" align="center" prop="address" />
          <el-table-column label="定位距离" align="center" width="90">
            <!-- 小于 1km 显示米，大于等于 1km 显示公里 -->
            <template #default="{ row }">
              <span v-if="row.courierDistanceKm != null">
                <template v-if="row.courierDistanceKm < 1"> {{ Math.round(row.courierDistanceKm * 1000) }} 米 </template>
                <template v-else> {{ row.courierDistanceKm.toFixed(2) }} 公里 </template>
              </span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="所属区域" align="center" prop="districtName" />
          <el-table-column label="所属门店" align="center" prop="shopName" width="140" />
          <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
            <template #default="scope">
              <el-tooltip content="订单内容" placement="top">
                <el-button link type="primary" @click="handleContent(scope.row)">订单内容</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
      </div>
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body>
      <FormHeaderInfo v-if="currentRow.workOrderNo">
        <template #left> 工单号: {{ currentRow.workOrderNo }} </template>
        <template #right>
          <el-tag type="primary"> {{ currentRow.statusName }}</el-tag>
        </template>
      </FormHeaderInfo>
      <el-table v-loading="dialog.loading" border :data="dialog.table.list">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="产品名称" align="center" prop="spuName" />
        <el-table-column label="规格" align="center" prop="skuName" />
        <el-table-column label="数量" align="center" prop="quantity" />
        <el-table-column label="单价" align="center" prop="price" />
        <el-table-column label="小计" align="center" prop="amount" />
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Order" lang="ts">
import { getOrderList, getOrderStatusOptions, getCancelAuditStatusOptions } from '@/api/infoManage/orderManage/index';
import { OrderForm, OrderQuery, OrderVO } from '@/api/infoManage/orderManage/types';
import { listDept } from '@/api/system/dept/index';
import type { DeptVO } from '@/api/system/dept/types';
import { listWorkerArea } from '@/api/system/workerAreaDivision/index';
import { workerAreaVO, workerAreaQuery } from '@/api/system/workerAreaDivision/types';
import { log } from 'console';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const orderList = ref<OrderVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const currentRow = ref(null);
const activeName = ref('gas');

// 下拉选项数据
const orderStatusOptions = ref<{ value: string; label: string }[]>([]);
const cancelAuditStatusOptions = ref<{ value: string; label: string }[]>([]);
const shopList = ref<DeptVO[]>([]);
const courierList = ref<workerAreaVO[]>([]);

const queryFormRef = ref<ElFormInstance>();

const initFormData: OrderForm = {
  code: '',
  contact: '',
  phone: '',
  address: '',
  identityNumber: '',
  usageType: undefined,
  courierId: undefined,
  courierName: '',
  autoDispatch: false,
  remark: '',
  orderTime: '',
  orderSource: undefined,
  deliveryMethod: '',
  paymentStatus: false,
  status: undefined,
  cancelAuditStatus: '',
  shopId: undefined,
  shopName: ''
};

const data = reactive<PageData<OrderForm, OrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    shopId: undefined,
    courierId: undefined,
    orderSource: undefined,
    status: undefined,
    cancelAuditStatus: '',
    accessoriesFlag: false
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  loading: false,
  visible: false,
  title: '',
  table: {
    list: [],
    pageNum: 1,
    pageSize: 30,
    total: 0
  }
});

/** 查询订单列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getOrderList(queryParams.value);
    orderList.value = (res.rows || []).map((item) => {
      return {
        ...item,
        orderNo: item.workOrder?.orderNo
      };
    });
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取订单列表失败:', error);
    proxy?.$modal.msgError('获取订单列表失败');
  } finally {
    loading.value = false;
  }
};

const tabChange = (val) => {
  console.log('valaaa', val);
  queryParams.value.accessoriesFlag = val === 'parts' ? true : false;
  queryParams.value.pageNum = 1;
  getList();
};

/** 获取部门列表（供应站） */
const getDepList = async () => {
  try {
    const res = await listDept();
    if (res.data) {
      const stations = res.data.filter((item) => item.deptCategory === 'SHOP');
      shopList.value = stations;
    }
  } catch (error) {
    console.error('获取部门列表失败：', error);
  }
};

/** 获取送气工列表 */
const getCourierList = async (shopId?: number) => {
  try {
    const workerUserParams: workerAreaQuery = {
      shopId: shopId,
      status: 0
    };
    const res = await listWorkerArea(workerUserParams);
    courierList.value = res.rows || [];
  } catch (error) {
    console.error('获取送气工列表失败：', error);
  }
};

/** 门店变化时的处理 */
const handleShopChange = (shopId: number) => {
  // 清空送气工选择
  queryParams.value.courierId = undefined;
  // 重新加载送气工列表
  getCourierList(shopId);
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
const handleSelectionChange = (selection: OrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 修改按钮操作 */
const handleUpdate = async (row?: OrderVO) => {
  console.log('修改订单', row);
};

/** 删除按钮操作 */
const handleDelete = async (row?: OrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除订单编号为"' + _ids + '"的数据项？');
  proxy?.$modal.msgSuccess('删除成功');
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'order/export',
    {
      ...queryParams.value
    },
    `order_${new Date().getTime()}.xlsx`
  );
};

const handleContent = (row: OrderVO) => {
  currentRow.value = row;
  dialog.value.visible = true;
  dialog.value.loading = true;
  dialog.value.title = '配件订单内容';
  dialog.value.table.list = row.slaves || [];
  dialog.value.loading = false;
};

/** 获取订单来源文本 */
const getOrderSourceText = (source?: number) => {
  const sourceMap: Record<number, string> = {
    1: '电脑',
    2: '手机',
    3: '微信',
    4: '自助柜',
    5: '自助下单',
    6: '二维码下单',
    7: '微信小程序'
  };
  return source ? sourceMap[source] || '-' : '-';
};

onMounted(() => {
  getList();
  getDepList();
  getCourierList();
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
