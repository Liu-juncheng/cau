<template>
  <div class="container-view">
    <div class="head">
      <div class="head-title">{{ pageTitle }}</div>
      <div class="head-operate">
        <el-button icon="Printer" @click="print" v-if="operationType === 'detail'" text bg>打印</el-button>
        <el-button @click="cancel">{{ operationType === 'detail' ? '关 闭' : '取 消' }}</el-button>
        <el-button type="primary" @click="submitForm" v-if="operationType !== 'detail'">{{
          operationType === 'audit' ? '确 定' : '保 存'
        }}</el-button>
      </div>
    </div>
    <div class="body" v-loading="loading">
      <template v-if="operationType === 'detail'">
        <el-tabs v-model="activeName" class="flex-1 header-tabs">
          <el-tab-pane label="出库库单" name="stock"></el-tab-pane>
          <el-tab-pane label="审核信息" name="audit"></el-tab-pane>
        </el-tabs>
      </template>
      <template v-if="activeName === 'stock'">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-row :gutter="30" type="flex">
            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="出库单编号" prop="code">
                <el-input v-model="form.code" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="关联工单" prop="code">
                <el-input v-model="form.workerCode" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6">
              <el-form-item label="申请人/部门" prop="applyUserId">
                <el-select
                  v-model="form.applyUserId"
                  placeholder="请选择"
                  clearable
                  filterable
                  style="width: 100%"
                  :disabled="operationType === 'detail' || operationType === 'audit'"
                >
                  <el-option v-for="item in userList" :key="item.userId" :label="item.nickName" :value="item.userId" />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="供应站" prop="supplierName">
                <el-input v-model="form.supplierName" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="制单人" prop="preparedName">
                <el-input v-model="form.preparedName" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="出库类型" prop="sourceName">
                <el-input v-model="form.sourceName" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6">
              <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" placeholder="请输入" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <SplitTitle
            title="出库单明细"
            :show-right="true"
            :fontBold="false"
            class="mb-[16px]"
            v-if="operationType !== 'detail' && operationType !== 'audit'"
          >
            <template #right>
              <el-button text icon="Plus" type="info" bg @click="handleSelect('parts')">从订单关联</el-button>
              <el-button text icon="Plus" type="info" bg @click="handleSelect('product')">选择产品</el-button>
            </template>
          </SplitTitle>

          <el-row :gutter="30" type="flex">
            <el-table
              :data="form.items"
              ref="tableRef"
              style="width: 100%"
              row-key="id"
              show-summary
              :summary-method="getSummaries"
              show-overflow-tooltip
            >
              <el-table-column type="index" label="序号" align="center" width="80" />
              <el-table-column label="产品编号" align="center" prop="commodityCode" width="auto" />
              <el-table-column label="产品名称" align="center" prop="commodityName" width="auto" />
              <el-table-column label="规格型号" align="center" prop="spec" />
              <el-table-column label="计量单位" align="center" prop="unit" />
              <el-table-column label="出库仓库" align="center" prop="warehouseName" min-width="120">
                <template #default="scope">
                  <el-select
                    v-model="scope.row.warehouseId"
                    placeholder="请选择仓库"
                    clearable
                    filterable
                    style="width: 100%"
                    :disabled="operationType === 'detail' || operationType === 'audit'"
                    @change="(val) => handleWarehouseChange(val, scope.row)"
                  >
                    <el-option v-for="warehouse in warehouseList" :key="warehouse.id" :label="warehouse.name" :value="warehouse.id" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="出库仓位" align="center" prop="warehousePositionName" min-width="120">
                <template #default="scope">
                  <el-select
                    v-model="scope.row.positionId"
                    placeholder="请选择仓位"
                    clearable
                    filterable
                    style="width: 100%"
                    :disabled="!scope.row.warehouseId || operationType === 'detail' || operationType === 'audit'"
                    @change="(val) => handlePositionChange(val, scope.row)"
                  >
                    <el-option
                      v-for="position in positionListMap.get(scope.row.warehouseId) || []"
                      :key="position.id"
                      :label="position.name"
                      :value="position.id"
                    />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="出库数量" align="center" prop="quantity" min-width="180">
                <template #default="scope">
                  <div class="flex items-center justify-center">
                    <el-input-number
                      v-model="scope.row.quantity"
                      :min="0"
                      :max="Number(scope.row.inventory) || Infinity"
                      controls-position="right"
                      style="width: 100%"
                      :disabled="!scope.row.positionId || scope.row.inventory === 0 || operationType === 'detail' || operationType === 'audit'"
                    />
                    <div v-if="scope.row.positionId" class="text-xs text-gray-400 mt-1">
                      <div>库存量:</div>
                      <div>{{ scope.row.inventory || 0 }}</div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="含税单价" align="center" prop="price" min-width="120">
                <template #default="scope">
                  <el-input-number
                    v-model="scope.row.price"
                    :min="0"
                    :precision="2"
                    controls-position="right"
                    style="width: 100%"
                    :disabled="!scope.row.positionId || scope.row.inventory === 0 || operationType === 'detail' || operationType === 'audit'"
                  />
                </template>
              </el-table-column>
              <el-table-column label="含税金额" align="center" prop="amount">
                <template #default="scope">
                  {{ (scope.row.quantity * scope.row.price).toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" prop="remark" min-width="120">
                <template #default="scope">
                  <el-input v-model="scope.row.remark" :disabled="operationType === 'detail' || operationType === 'audit'" />
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="80" v-if="operationType !== 'detail' && operationType !== 'audit'">
                <template #default="scope">
                  <el-button type="danger" link @click="handleDeleteRow(scope.$index, scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-row>

          <!-- 审核字段 -->
          <template v-if="operationType === 'audit'">
            <el-row :gutter="30" type="flex" class="pt-[16px]">
              <el-col :span="6">
                <el-form-item label="审核结果" prop="status">
                  <el-radio-group v-model="form.status">
                    <el-radio :value="true">通过</el-radio>
                    <el-radio :value="false">不通过</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col style="flex: 1">
                <el-form-item label="审核意见" prop="comment">
                  <el-input v-model="form.comment" type="textarea" :rows="3" placeholder="请输入审核意见" />
                </el-form-item>
              </el-col>
            </el-row>
          </template>
        </el-form>
      </template>

      <!-- 审核信息列表 -->
      <template v-if="activeName === 'audit'">
        <el-table :data="auditInfoList" border style="width: 100%">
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
    </div>

    <!-- 选择产品 -->
    <ProductTreeSelect v-model="productVisible" @selection-change="onProductSelect" />

    <!-- 从订单选择弹窗 -->
    <TableSelect
      v-model="orderVisible"
      :title="orderTitle"
      :columns="orderColumns"
      :data="orderTableData"
      :total="orderTotal"
      @search="handleOrderSearch"
      @reset="handleOrderResetForm"
      @confirm="handleOrderConfirm"
    >
      <!-- 自定义搜索条件插槽 -->
      <template #search>
        <el-form-item label="订单号">
          <el-input v-model="orderSearchForm.code" placeholder="请输入订单号" clearable />
        </el-form-item>
      </template>

      <!-- 自定义状态列插槽 -->
      <template #status="{ row }">
        {{ selectDictLabel(order_goods_status, row.status) }}
      </template>
    </TableSelect>
  </div>
</template>

<script setup lang="ts">
import TableSelect from '@/components/TableSelect/index.vue';
import type { BizOutboundOrderItemVo } from '@/api/storeManage/deliveryManage/types';
import { deliveryAdd, deliveryUpdate, deliveryDetail, deliveryItemDelete, deliveryStock } from '@/api/storeManage/deliveryManage/index';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import type { WarehouseVO } from '@/api/storeManage/warehouseManage/types';
import { getPositionList } from '@/api/storeManage/storePosition/index';
import type { PositionVO } from '@/api/storeManage/storePosition/types';
import { processTaskApprove, processTaskReject, processTaskAuditinfo } from '@/api/system/processManage/index';
import { getOrderList, getOrderStatusOptions, getCancelAuditStatusOptions } from '@/api/infoManage/orderManage/index';
import { OrderForm, OrderQuery, OrderVO } from '@/api/infoManage/orderManage/types';

import { listDept } from '@/api/system/dept/index';
import type { DeptVO } from '@/api/system/dept/types';
import { listUserByRole } from '@/api/system/user/index';
import type { UserVO } from '@/api/system/user/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, order_status, gas_usage, audit_info_status } = toRefs(
  proxy?.useDict('order_goods_status', 'order_status', 'gas_usage', 'audit_info_status')
);
import { selectDictLabel } from '@/utils/ruoyi';
//出库单模板
import stock_panels from '@/views/printDesigner/templateJson/stock_panels';

const router = useRouter();
const route = useRoute();
const activeName = ref('stock');

const operationType = ref('');
const approvalTaskId = ref('');
const auditInstanceId = ref('');

const loading = ref(false);
const pageTitle = ref('');
const formRef = ref('null');
const productVisible = ref(false);
const auditInfoList = ref<any[]>([]);

// 标题映射
const TITLE_MAP: Record<string, string> = {
  edit: '修改出库单',
  audit: '审核出库单',
  detail: '出库单详情'
};

// 供应站、用户和仓库列表
const shopList = ref<DeptVO[]>([]);
const userList = ref<UserVO[]>([]);
const workOrderList = ref<any[]>([]);
const warehouseList = ref<WarehouseVO[]>([]);
const positionListMap = ref<Map<string | number, PositionVO[]>>(new Map());

const orderVisible = ref(false);
const orderTitle = ref('选择订单');
// 搜索表单
const orderSearchForm = reactive({
  code: ''
});

const orderColumns = [
  { prop: 'code', label: '订单号', minWidth: 150 },
  { prop: 'contact', label: '联系人', minWidth: 120 },
  { prop: 'amount', label: '金额', width: 120 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { prop: 'remark', label: '备注', minWidth: 150 }
];

// 表格数据
const orderTableData = ref<OrderVO[]>([]);
const orderTotal = ref(0);

const initFormData = {
  shopId: '',
  applyUserId: '',
  workOrderId: '',
  remark: '',
  items: [] as BizOutboundOrderItemVo[],
  status: true,
  comment: ''
};

const data = reactive({
  form: { ...initFormData },
  rules: {
    applyUserId: [{ required: true, message: '申请人不能为空', trigger: 'blur' }]
  }
});

const { form, rules } = toRefs(data);

const handleSelect = (type: string) => {
  if (type === 'parts') {
    orderVisible.value = true;
    handleOrderSearch({ page: 1, pageSize: 30 });
  } else {
    productVisible.value = true;
  }
};
// 产品选择
const onProductSelect = (list: any[]) => {
  console.log('产品选择父组件---', list);
  if (!list.length) {
    form.value.items = [];
  }
  list.forEach((product) => {
    const existingItem = form.value.items?.find((item) => item.specId === product.id);
    if (!existingItem) {
      form.value.items.push({
        specId: product.id,
        commodityId: product.commodityId,
        commodityCode: product.code,
        commodityName: product.name,
        spec: product.spec,
        unit: product.unit,
        quantity: 0, //出库数量
        inventory: 0, //库存数量
        price: Number(product.price) || 0,
        amount: Number(product.price) || 0,
        warehouseId: null,
        warehouseName: '',
        positionId: null,
        warehousePositionName: '',
        remark: ''
      });
    }
  });
};

// 删除行
const handleDeleteRow = async (index: number, row: deliveryVO) => {
  if (row.id) await deliveryItemDelete(row.orderId, row.id);
  form.value.items.splice(index, 1);
};

const getDetailData = async (id: string, type: string) => {
  loading.value = true;
  try {
    const res = await deliveryDetail(id);
    const data = res.data;
    form.value = {
      ...data,
      items:
        data.items?.map((item: any) => ({
          ...item,
          specId: item.specId,
          commodityId: item.commodityId,
          commodityCode: item.commodityCode,
          commodityName: item.commodityName,
          spec: item.spec,
          unit: item.unit,
          quantity: Number(item.quantity) || 0,
          price: Number(item.price) || 0,
          amount: Number(item.amount) || 0,
          warehouseId: item.warehouseId,
          warehouseName: item.warehouseName,
          positionId: item.positionId,
          warehousePositionName: item.warehousePositionName,
          remark: item.remark || ''
        })) || []
    };

    // 加载每个产品对应仓库的仓位列表
    if (form.value.items && form.value.items.length > 0) {
      const warehouseIds = [...new Set(form.value.items.map((item) => item.warehouseId).filter(Boolean))];
      await Promise.all(warehouseIds.map((id) => getPositionListByWarehouse(id as number)));
    }
    // 如果是详情页面，获取审核信息
    if (type === 'detail' && auditInstanceId.value) {
      await getAuditInfo(data.auditInstanceId);
    }
  } catch (error) {
    console.error('获取详情失败：', error);
  } finally {
    loading.value = false;
  }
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

/** 获取用户列表 */
const getUserList = async () => {
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    userList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取用户列表失败：', error);
  }
};

// 获取仓库列表
const getWarehouseListData = async () => {
  try {
    const res = await getWarehouseList();
    warehouseList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取仓库列表失败：', error);
  }
};

// 表单重置
const reset = () => {
  form.value = { ...initFormData };
};

watch(
  () => [route.query.id, route.query.operationType, route.query.approvalTaskId, route.query.auditI],
  async ([id, type, taskId, instanceId]) => {
    console.log('监听到参数变化:', id, type);
    operationType.value = (type as string) || '';
    approvalTaskId.value = (taskId as string) || '';
    auditInstanceId.value = (instanceId as string) || '';
    auditInfoList.value = [];
    if (id) {
      pageTitle.value = TITLE_MAP[operationType.value] || '编辑出库单';
      await Promise.all([getDepList(), getUserList(), getWarehouseListData()]);
      await getDetailData(id as string, operationType.value);
    } else {
      pageTitle.value = '新增出库单';
      await Promise.all([getDepList(), getUserList(), getWarehouseListData()]);
      reset();
    }
  },
  { immediate: true }
);
/**
 * 出库流程:
 * 1,如果从订单关联选择产品, 则需要从该订单下获取对应的的商品规格,如果该订单下的产品规格没有入库，则无法出库！
 * 2,如果选择产品, 则需要从该产品下获取对应的的产品规格,如果该产品下的产品规格没有入库，则也无法出库！
 * 3,通过调用 deliveryStock 该接口检查对应仓库下的库存
 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    try {
      if (form.value.id && operationType.value === 'audit') {
        // 审核操作
        const params = {
          id: approvalTaskId.value,
          comment: form.value.comment
        };
        form.value.status ? await processTaskApprove(params) : await processTaskReject(params);
        proxy?.$modal.msgSuccess('审核成功');
      } else if (form.value.id) {
        // 编辑操作
        // 校验出库仓库和出库仓位
        for (let i = 0; i < form.value.items.length; i++) {
          const item = form.value.items[i];
          if (!item.warehouseId) {
            proxy?.$modal.msgWarning(`第 ${i + 1} 行，出库仓库未填写`);
            return;
          }
          if (!item.positionId) {
            proxy?.$modal.msgWarning(`第 ${i + 1} 行，出库仓位未填写`);
            return;
          }
        }
        await deliveryUpdate(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        // 新增操作
        if (!form.value.items.length) {
          proxy?.$modal.msgWarning('请选择出库产品！');
          return;
        }
        // 校验出库仓库和出库仓位
        for (let i = 0; i < form.value.items.length; i++) {
          const item = form.value.items[i];
          if (!item.warehouseId) {
            proxy?.$modal.msgWarning(`第 ${i + 1} 行，出库仓库未填写`);
            return;
          }
          if (!item.positionId) {
            proxy?.$modal.msgWarning(`第 ${i + 1} 行，出库仓位未填写`);
            return;
          }
        }
        await deliveryAdd(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      cancel();
    } catch (error) {
      console.error('提交失败:', error);
    }
  });
};

const cancel = () => {
  reset();
  router.back();
};

// 仓库变化时，清空仓位选择并加载仓位列表
const handleWarehouseChange = async (warehouseId: number, row: BizOutboundOrderItemVo) => {
  row.positionId = null;
  row.warehousePositionName = '';

  if (warehouseId) {
    const warehouse = warehouseList.value.find((w) => w.id === warehouseId);
    if (warehouse) {
      row.warehouseName = warehouse.name;
    }
    await getPositionListByWarehouse(warehouseId);
  }
};

// 仓位选择变化时，更新仓位名称并查询库存
const handlePositionChange = async (positionId: string | number, row: any) => {
  if (!positionId) {
    row.warehousePositionName = '';
    row.inventory = 0;
    return;
  }
  const positions = positionListMap.value.get(row.warehouseId);
  const position = positions?.find((p) => p.id === positionId);
  if (position) {
    row.warehousePositionName = position.name;
  }
  // 获取对应仓库规格的库存
  if (row.warehouseId && row.specId) {
    try {
      const res = await deliveryStock(row.warehouseId, row.specId);
      res.data ? (row.inventory = res.data?.inventory || 0) : (row.inventory = 0);
    } catch (error) {
      console.error('查询库存失败：', error);
      row.inventory = 0;
    }
  }
};

// 获取指定仓库的仓位列表
const getPositionListByWarehouse = async (warehouseId: string | number) => {
  if (!warehouseId) return [];

  if (positionListMap.value.has(warehouseId)) {
    return positionListMap.value.get(warehouseId) || [];
  }

  try {
    const res = await getPositionList(null, warehouseId);
    const positions = (res as any).rows || [];
    positionListMap.value.set(warehouseId, positions);
    return positions;
  } catch (error) {
    console.error('获取仓位列表失败：', error);
    return [];
  }
};

// 查询订单数据
const handleOrderSearch = async (params: { page: number; pageSize: number }) => {
  try {
    const queryParams = {
      pageNum: params.page,
      pageSize: params.pageSize,
      code: orderSearchForm.code
    };
    const res = await getOrderList(queryParams);
    console.log('原始订单列表返回---', res.rows);
    // 过滤存在slaves商品规格的订单数据
    const orderList = (res.rows || []).filter((item: OrderVO) => item.slaves.length > 0);
    console.log('订单列表返回---过滤后', orderList);

    orderTableData.value = orderList;
    orderTotal.value = orderList.length || 0;
  } catch (error) {
    console.error('查询订单失败：', error);
    orderTableData.value = [];
    orderTotal.value = 0;
  }
};

// 确认选择订单
const handleOrderConfirm = (data: OrderVO[]) => {
  console.log('选择的订单数据：', data);

  data.forEach((order) => {
    // 处理订单的 slaves 数据
    if (order.slaves.length) {
      order.slaves.forEach((slave: any) => {
        const existingItem = form.value.items?.find((item: any) => item.specId === slave.id && item.purchaseOrderId === order.id);
        console.log('选择订单拿数据', existingItem);

        if (!existingItem) {
          form.value.items.push({
            specId: slave.commoditySpecId || slave.id, //订单中的商品规格id
            commodityId: slave.commodityId, //商品id
            commodityCode: slave.commodityCode || slave.code,
            commodityName: slave.commodityName || slave.name || slave.spuName, //产品名称
            spec: slave.spec || slave.skuName, //产品规格
            unit: slave.unit,
            quantity: Number(slave.quantity) || 1,
            inventory: Number(slave.currentStock) || 0, //库存量
            price: Number(slave.price) || 0,
            amount: Number(slave.amount) || 0,
            purchaseOrderCode: order.code, //订单编号
            orderSlaveId: order.id //订单id
          });
        }
        console.log('处理后==', form.value.items);
      });
    }
  });
};

// 重置搜索表单
const handleOrderResetForm = () => {
  orderSearchForm.code = '';
};

/** 表格合计行 */
const getSummaries = (param: any) => {
  const { columns, data } = param;
  const sums: string[] = [];
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = '合计';
      return;
    }
    // 产品编号列 - 统计数量
    if (column.property === 'commodityCode') {
      sums[index] = '产品种类: ' + data.length.toString() + '个';
      return;
    }
    // 出库数量列 - 求和
    if (column.property === 'quantity') {
      const values = data.map((item: any) => Number(item.quantity) || 0);
      const total = values.reduce((prev: number, curr: number) => prev + curr, 0);
      sums[index] = '产品总数: ' + total.toString() + '个';
      return;
    }
    // 含税金额列 - 求和
    if (column.property === 'amount') {
      const values = data.map((item: any) => (Number(item.quantity) || 0) * (Number(item.price) || 0));
      const total = values.reduce((prev: number, curr: number) => prev + curr, 0);
      sums[index] = '合计金额(元): ' + total.toFixed(2);
      return;
    }
    sums[index] = '';
  });
  return sums;
};

//打印出库单
const print = () => {
  const hiPrint = proxy?.$hiPrint;
  console.log('查看打印--全局对象', hiPrint);
  let printData = {
    preparedTime: form.value.preparedTime,
    client: '',
    code: form.value.code,
    table: form.value.items,
    preparedName: form.value.preparedName
  };
  console.log('表单数据', form.value.items);

  let hiprintTemplate = new hiPrint.PrintTemplate({ template: stock_panels });
  hiprintTemplate.print(printData);
};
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
    margin-top: 16px;
    padding: 16px;
    background: #fff;
    height: 100vh;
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
