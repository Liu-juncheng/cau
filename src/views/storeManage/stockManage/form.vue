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
          <el-tab-pane label="入库单" name="stock"></el-tab-pane>
          <el-tab-pane label="审核信息" name="audit"></el-tab-pane>
        </el-tabs>
      </template>

      <template v-if="activeName === 'stock'">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-row :gutter="30" type="flex">
            <el-col :span="6" v-if="operationType === 'detail' || operationType === 'audit'">
              <el-form-item label="入库单编号" prop="code">
                <el-input v-model="form.code" :disabled="operationType === 'detail' || operationType === 'audit'"></el-input>
              </el-form-item>
            </el-col>

            <el-col :span="6">
              <el-form-item label="供应商" prop="supplierId">
                <el-select
                  v-model="form.supplierId"
                  placeholder="请选择供应商"
                  clearable
                  filterable
                  style="width: 100%"
                  :disabled="operationType === 'detail' || operationType === 'audit'"
                >
                  <el-option v-for="item in supplierList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="6">
              <el-form-item label="入库仓库" prop="warehouseId">
                <el-select
                  v-model="form.warehouseId"
                  placeholder="请选择入库仓库"
                  clearable
                  filterable
                  style="width: 100%"
                  @change="handleWarehouseChange"
                  :disabled="operationType === 'detail' || operationType === 'audit'"
                >
                  <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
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
              <el-form-item label="入库类型" prop="type">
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
            title="入库单明细"
            :show-right="true"
            :fontBold="false"
            class="mb-[16px]"
            v-if="operationType !== 'detail' && operationType !== 'audit'"
          >
            <template #right>
              <el-button text icon="Plus" type="info" bg @click="handleSelect('purchase')">从采购单关联</el-button>
              <el-button text icon="Plus" type="info" bg @click="handleSelect('product')">选择产品</el-button>
            </template>
          </SplitTitle>

          <el-row :gutter="30" type="flex">
            <el-table :data="form.items" ref="tableRef" style="width: 100%" row-key="id" show-summary :summary-method="getSummaries">
              <el-table-column type="index" label="序号" align="center" width="80" />
              <el-table-column label="采购单号" align="center" prop="purchaseOrderCode" min-width="120" />
              <el-table-column label="产品编号" align="center" prop="commodityCode" min-width="120" />
              <el-table-column label="产品名称" align="center" prop="commodityName" min-width="150" />
              <el-table-column label="规格型号" align="center" prop="spec" min-width="120" />
              <el-table-column label="计量单位" align="center" prop="unit" width="100" />
              <el-table-column label="入库数量" align="center" prop="quantity" width="120">
                <template #default="scope">
                  <el-input-number
                    v-model="scope.row.quantity"
                    :min="0"
                    controls-position="right"
                    style="width: 100%"
                    :disabled="operationType === 'detail' || operationType === 'audit'"
                  />
                </template>
              </el-table-column>
              <el-table-column label="存放仓位" align="center" prop="warehousePositionName" min-width="120">
                <template #default="scope">
                  <el-select
                    v-model="scope.row.warehousePositionId"
                    placeholder="请选择仓位"
                    clearable
                    filterable
                    style="width: 100%"
                    :disabled="!form.warehouseId || operationType === 'detail' || operationType === 'audit'"
                    @change="(val) => handlePositionChange(val, scope.row)"
                  >
                    <el-option
                      v-for="position in positionListMap.get(form.warehouseId) || []"
                      :key="position.id"
                      :label="position.name"
                      :value="position.id"
                    />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="含税单价" align="center" prop="price" width="120">
                <template #default="scope">
                  <el-input-number
                    v-model="scope.row.price"
                    :min="0"
                    :precision="2"
                    controls-position="right"
                    style="width: 100%"
                    :disabled="operationType === 'detail' || operationType === 'audit'"
                  />
                </template>
              </el-table-column>
              <el-table-column label="含税金额" align="center" prop="amount" width="120">
                <template #default="scope">
                  {{ (scope.row.quantity * scope.row.price).toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column label="现存量" align="center" prop="currentStock" width="100" />
              <el-table-column label="备注" align="center" prop="remark" min-width="150">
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

    <!-- 产品选择 -->
    <ProductTreeSelect v-model="productVisible" @selection-change="onProductSelect" />

    <!-- 采购单选择 -->
    <TableSelect
      v-model="purchaseVisible"
      :title="purchaseTitle"
      :columns="purchaseColumns"
      :data="purchaseTableData"
      :total="purchaseTotal"
      @search="handlePurchaseSearch"
      @reset="handlePurchaseResetForm"
      @confirm="handlePurchaseConfirm"
    >
      <!-- 自定义搜索条件插槽 -->
      <template #search>
        <el-form-item label="采购单编号">
          <el-input v-model="purchaseSearchForm.code" placeholder="请输入采购单编号" clearable />
        </el-form-item>

        <el-form-item label="供应站">
          <el-select v-model="purchaseSearchForm.supplierId" placeholder="请选择供应站点" clearable filterable>
            <el-option v-for="supplier in supplierList" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="负责人">
          <el-select v-model="purchaseSearchForm.purchaserId" placeholder="请选择负责人" clearable filterable>
            <el-option v-for="user in userList" :key="user.userId" :label="user.userName" :value="user.userId" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 自定义状态列插槽 -->
      <template #status="{ row }">
        <!-- <el-tag :type="getOrderStatusType(row.status)">
          {{ getOrderStatusText(row.status) }}
        </el-tag> -->
      </template>
    </TableSelect>
  </div>
</template>

<script setup lang="ts">
import { numberToRMB } from '@/utils/index';
import TableSelect from '@/components/TableSelect/index.vue';
import { getPurchaseOrderList } from '@/api/storeManage/purchaseManage/index';
import type { PurchaseOrderVO } from '@/api/storeManage/purchaseManage/types';
import type { BizInboundOrderItemVo, StockFormData } from '@/api/storeManage/stockManage/types';
import { stockAdd, stockUpdate, stockDetail, stockyItemDelete, stockItemAdd, stockyItemEdit } from '@/api/storeManage/stockManage/index';
import { getProductSupplierList } from '@/api/erp/productSupplier/index';
import type { ProductSupplierVO } from '@/api/erp/productSupplier/types';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import type { WarehouseVO } from '@/api/storeManage/warehouseManage/types';
import { getPositionList } from '@/api/storeManage/storePosition/index';
import type { PositionVO } from '@/api/storeManage/storePosition/types';
import { processTaskApprove, processTaskReject, processTaskAuditinfo } from '@/api/system/processManage/index';
import { listUserByRole } from '@/api/system/user/index';
import type { UserVO } from '@/api/system/user/types';

const activeName = ref('stock');

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { audit_info_status, order_status, gas_usage } = toRefs(proxy?.useDict('audit_info_status', 'order_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';
//入库单模板
import in_storage_panels from '@/views/printDesigner/templateJson/in_storage_panels';

const router = useRouter();
const route = useRoute();

const operationType = ref('');
const approvalTaskId = ref('');
const auditInstanceId = ref('');

const loading = ref(false);
const pageTitle = ref('');
const formRef = ref('null');
const productVisible = ref(false);
const purchaseVisible = ref(false);
const purchaseTitle = ref('选择采购单');
const auditInfoList = ref<any[]>([]);

const userList = ref<any[]>([]);

// 标题映射
const TITLE_MAP: Record<string, string> = {
  edit: '修改入库单',
  audit: '审核入库单',
  detail: '入库单详情'
};

// 供应商和仓库列表
const supplierList = ref<ProductSupplierVO[]>([]);
const warehouseList = ref<WarehouseVO[]>([]);
const positionListMap = ref<Map<string | number, PositionVO[]>>(new Map());

// 搜索表单
const purchaseSearchForm = reactive({
  code: '',
  purchaserId: '',
  supplierId: '',
  pageNum: 1,
  pageSize: 30
});

const purchaseColumns = [
  { prop: 'code', label: '采购单编号', minWidth: 150 },
  { prop: 'amount', label: '采购金额', width: 120 },
  { prop: 'purchaserName', label: '负责人', width: 120 },
  { prop: 'supplierName', label: '供应站', minWidth: 150 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { prop: 'remark', label: '备注', minWidth: 200 }
];

// 表格数据
const purchaseTableData = ref<PurchaseOrderVO[]>([]);
const purchaseTotal = ref(0);

const initFormData: StockFormData = {
  id: null,
  code: '',
  supplierId: '',
  supplierName: '',
  warehouseId: '',
  wareHouseId: '', // 兼容后端字段名
  preparedName: '',
  type: '',
  remark: '',
  items: [] as BizInboundOrderItemVo[],
  status: true,
  comment: ''
};

const data = reactive({
  form: { ...initFormData } as StockFormData,
  rules: {
    supplierId: [{ required: true, message: '供应商不能为空', trigger: 'blur' }],
    warehouseId: [{ required: true, message: '入库仓库不能为空', trigger: 'blur' }],
    status: [
      { required: true },
      {
        validator: (_, value, callback) => {
          if (value === true || value === false) {
            callback();
          } else {
            callback(new Error('审核结果不能为空'));
          }
        },
        trigger: 'blur'
      }
    ]
  }
});

const { form, rules } = toRefs(data);

const handleSelect = (type: string) => {
  if (type === 'purchase') {
    purchaseVisible.value = true;
    // 初始化时加载采购单列表
    handlePurchaseSearch({ page: 1, pageSize: 30 });
  } else {
    productVisible.value = true;
  }
};

// 查询数据
const handlePurchaseSearch = async (params: { page: number; pageSize: number }) => {
  console.log('查询参数：', params, purchaseSearchForm);
  try {
    const queryParams = {
      pageNum: params.page,
      pageSize: params.pageSize,
      code: purchaseSearchForm.code,
      purchaserId: purchaseSearchForm.purchaserId,
      supplierId: purchaseSearchForm.supplierId,
      status: '2' // 只查询已审核的采购单
    };
    const res = await getPurchaseOrderList(queryParams);
    purchaseTableData.value = (res as any).rows || [];
    purchaseTotal.value = (res as any).total || 0;
  } catch (error) {
    console.error('查询采购单失败：', error);
  }
};

// 重置搜索表单
const handlePurchaseResetForm = () => {
  purchaseSearchForm.code = '';
  purchaseSearchForm.purchaserId = '';
  purchaseSearchForm.supplierId = '';
};

// 采购单确认选择
const handlePurchaseConfirm = (data: PurchaseOrderVO[]) => {
  console.log('选择的采购单：', data);
  // 将采购单的明细项添加到入库单中
  data.forEach((purchase) => {
    if (purchase.items && purchase.items.length > 0) {
      purchase.items.forEach((item) => {
        const existingItem = form.value.items?.find(
          (formItem) => formItem.commoditySpecId === item.purchaseId && formItem.purchaseOrderId === purchase.id
        );
        if (!existingItem) {
          form.value.items.push({
            purchaseId: purchase.purchaseOrderId,
            purchaseOrderCode: purchase.code,
            purchaseOrderItemId: item.id,
            commoditySpecId: item.commoditySpecId,
            commodityId: item.commodityId,
            commodityCode: item.commodityCode || item.code,
            commodityName: item.commodityName || item.name,
            spec: item.spec,
            unit: item.unit,
            quantity: Number(item.quantity) || 0,
            price: Number(item.price) || 0,
            amount: (Number(item.quantity) || 0) * (Number(item.price) || 0),
            warehousePositionId: null,
            warehousePositionName: '',
            remark: item.remark || ''
          });
        }
      });
    }
  });

  handlePurchaseResetForm();
};

const onProductSelect = (list: any[]) => {
  console.log('产品选择父组件---', list);
  if (!list.length) {
    form.value.items = [];
  }
  list.forEach((product) => {
    const existingItem = form.value.items?.find((item) => item.commoditySpecId === product.id);
    if (!existingItem) {
      form.value.items.push({
        commoditySpecId: product.id,
        commodityId: product.commodityId,
        commodityCode: product.code, // 产品编号
        commodityName: product.name, // 产品名称
        spec: product.spec, // 规格型号
        unit: product.unit, // 计量单位
        quantity: 1, // 默认数量

        price: Number(product.price) || 0, // 含税单价
        amount: Number(product.price) || 0, // 含税金额
        warehousePositionId: null, // 仓位ID
        warehousePositionName: '', // 仓位名称
        remark: '', // 备注
        purchaseOrderCode: '', // 采购单号
        purchaseOrderId: null, // 采购单ID
        purchaseOrderItemId: null // 采购单明细ID
      });
    }
  });
};

// 删除行
const handleDeleteRow = (index: number, row: stockVO) => {
  if (row.id) {
    stockyItemDelete(row.receiptId, row.id);
  }
  form.value.items.splice(index, 1);
};

const getDetailData = async (id: string, type: string) => {
  loading.value = true;
  try {
    const res = await stockDetail(id);
    const data = res.data;
    // 映射字段名，处理后端返回的字段名不一致问题
    form.value = {
      ...data,
      warehouseId: data.wareHouseId || data.warehouseId, // 处理字段名不一致
      items:
        data.items?.map((item: any) => ({
          ...item,
          // 确保所有必要字段都有值
          commoditySpecId: item.commoditySpecId,
          commodityId: item.commodityId,
          commodityCode: item.commodityCode,
          commodityName: item.commodityName,
          spec: item.spec,
          unit: item.unit,
          quantity: Number(item.quantity) || 0,
          price: Number(item.price) || 0,
          amount: Number(item.amount) || 0,
          warehousePositionId: item.warehousePositionId,
          warehousePositionName: item.warehousePositionName,
          purchaseOrderId: item.purchaseOrderId,
          purchaseOrderCode: item.purchaseOrderCode,
          purchaseOrderItemId: item.purchaseOrderItemId,
          remark: item.remark || ''
        })) || []
    };

    // 如果有仓库ID，加载对应的仓位列表
    if (form.value.warehouseId) {
      await getPositionListByWarehouse(form.value.warehouseId);
    }

    // 如果是详情页面，获取审核信息
    if (type === 'detail' && auditInstanceId.value) {
      await getAuditInfo(auditInstanceId.value);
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
    console.log('审核信息列表：', auditInfoList.value);
  } catch (error) {
    console.error('获取审核信息失败:', error);
    auditInfoList.value = [];
  }
};

// 获取供应商列表
const getSupplierList = async () => {
  try {
    const res = await getProductSupplierList();
    supplierList.value = (res as any).rows || [];
  } catch (error) {
    console.error('获取供应商列表失败：', error);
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
  () => [route.query.id, route.query.operationType, route.query.approvalTaskId, route.query.auditInstanceId],
  async ([id, type, taskId, instanceId]) => {
    console.log('监听到参数变化:', id, type);
    operationType.value = (type as string) || '';
    approvalTaskId.value = (taskId as string) || '';
    auditInstanceId.value = (instanceId as string) || '';
    auditInfoList.value = [];
    if (id) {
      // 根据操作类型设置标题
      pageTitle.value = TITLE_MAP[operationType.value] || '编辑入库单';
      // 确保基础数据已加载完成再获取详情
      await Promise.all([getSupplierList(), getWarehouseListData()]);
      await getDetailData(id as string, operationType.value);
    } else {
      pageTitle.value = '新增入库单';
      reset(); // 新增时重置表单
    }
  },
  { immediate: true }
);

const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    // 校验仓位和单价
    if (form.value.items && form.value.items.length > 0) {
      for (let i = 0; i < form.value.items.length; i++) {
        const item = form.value.items[i];
        if (!item.warehousePositionId) {
          proxy?.$modal.msgWarning(`请选择第 ${i + 1} 行的存放仓位`);
          return;
        }
        if (item.price === undefined || item.price === null || item.price === '') {
          proxy?.$modal.msgWarning(`请填写第 ${i + 1} 行的含税单价`);
          return;
        }
      }
    }

    try {
      // 准备提交数据，确保字段名正确
      const submitData = {
        ...form.value,
        // 如果后端需要 wareHouseId 字段名
        wareHouseId: form.value.warehouseId
      };

      if (form.value.id && operationType.value === 'audit') {
        // 审核操作
        const params = {
          id: approvalTaskId.value,
          comment: form.value.comment
        };
        form.value.status ? await processTaskApprove(params) : await processTaskReject(params);
        proxy?.$modal.msgSuccess('审核成功');
      } else if (form.value.id) {
        console.log('表单提交参数==form=', form.value);
        // 编辑操作
        await stockUpdate(submitData);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        // 新增操作
        await stockAdd(submitData);
        proxy?.$modal.msgSuccess('新增成功');
      }
      console.log('提交的参数', submitData);
      cancel();
    } finally {
    }
  });
};

const cancel = () => {
  reset();
  router.back();
};

// 仓库变化时，清空所有行的仓位选择并加载仓位列表
const handleWarehouseChange = async () => {
  if (form.value.items && form.value.items.length > 0) {
    form.value.items.forEach((item) => {
      item.warehousePositionId = null;
      item.warehousePositionName = '';
    });
  }

  // 加载新仓库的仓位列表
  if (form.value.warehouseId) {
    await getPositionListByWarehouse(form.value.warehouseId);
  }
};

// 仓位选择变化时，更新仓位名称
const handlePositionChange = (positionId: string | number, row: BizInboundOrderItemVo) => {
  if (!positionId) {
    row.warehousePositionName = '';
    return;
  }
  const positions = positionListMap.value.get(form.value.warehouseId);
  const position = positions?.find((p) => p.id === positionId);
  if (position) {
    row.warehousePositionName = position.name;
  }
};

// 获取指定仓库的仓位列表
const getPositionListByWarehouse = async (warehouseId: string | number) => {
  if (!warehouseId) return [];

  // 如果已经缓存过，直接返回
  if (positionListMap.value.has(warehouseId)) {
    const positions = positionListMap.value.get(warehouseId) || [];
    // 更新表格中仓位名称（如果缺失的话）
    updatePositionNames(positions);
    return positions;
  }

  try {
    const res = await getPositionList(null, warehouseId);
    const positions = (res as any).rows || [];
    positionListMap.value.set(warehouseId, positions);
    // 更新表格中仓位名称（如果缺失的话）
    updatePositionNames(positions);
    return positions;
  } catch (error) {
    console.error('获取仓位列表失败：', error);
    return [];
  }
};

// 更新表格中缺失的仓位名称
const updatePositionNames = (positions: PositionVO[]) => {
  if (form.value.items && form.value.items.length > 0) {
    form.value.items.forEach((item) => {
      if (item.warehousePositionId && !item.warehousePositionName) {
        const position = positions.find((p) => p.id === item.warehousePositionId);
        if (position) {
          item.warehousePositionName = position.name;
        }
      }
    });
  }
};

/** 查询用户列表 */
const getUserList = async () => {
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    console.log('用户列表返回==', res);
    userList.value = res.rows || [];
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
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
    // 入库数量列 - 求和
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

//打印入库单
const print = () => {
  const hiPrint = proxy?.$hiPrint;
  console.log('查看打印--全局对象', hiPrint);

  let printData = {
    preparedTime: form.value.preparedTime,
    code: form.value.code,
    supplierName: form.value.supplierName,
    wareHouseName: form.value.wareHouseName,
    table: form.value.items,
    preparedName: form.value.preparedName
  };
  console.log('表单数据', form.value.items);

  //构造打印数据
  const table = printData.table || [];
  let totalQuantity = 0;
  let totalAmount = 0;
  // 过滤掉最后一行（空行 / 合计行）
  const validRows = table.filter((item) => item.commodityName !== '');

  validRows.forEach((item) => {
    totalQuantity += Number(item.quantity || 0);
    totalAmount += +Number(item.amount || 0);
  });

  // 人民币大写
  const amountRMB = numberToRMB(totalAmount);

  const totalRow = {
    commodityName: '合计',
    commodityCode: '',
    spec: amountRMB,
    unit: '',
    quantity: totalQuantity,
    price: '',
    amount: '￥' + totalAmount.toFixed(2),
    remark: ''
  };

  // 移除原最后一行
  printData.table = validRows;

  // 插入合计行
  printData.table.push(totalRow);

  let hiprintTemplate = new hiPrint.PrintTemplate({ template: in_storage_panels });
  hiprintTemplate.print(printData);
};

onMounted(async () => {
  // 如果不是编辑模式，直接加载基础数据
  if (!route.query.id) {
    await Promise.all([getSupplierList(), getWarehouseListData(), getUserList()]);
  }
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
