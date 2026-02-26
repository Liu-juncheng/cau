<template>
  <div class="view-content" :class="isIndexComponent ? 'bg-white' : ''">
    <div v-if="isIndexComponent" class="flex align-center tab-wrap width-[100%] mb-[20px]">
      <div
        v-for="(item, index) in tabList"
        :key="index"
        class="tab-item"
        :class="index == activeTabIndex ? 'active' : ''"
        @click="onChangeTab(index)"
      >
        {{ item.title }}
      </div>
    </div>
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" label-width="aoto">
            <el-row :gutter="20" align="middle">
              <el-col :span="5">
                <el-form-item label="采购单号" prop="code">
                  <el-input v-model="queryParams.code" placeholder="请输入" clearable @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :span="5">
                <el-form-item label="负责人" prop="purchaserId">
                  <el-select v-model="queryParams.purchaserId" placeholder="请选择负责人" clearable filterable>
                    <el-option v-for="user in userList" :key="user.userId" :label="user.userName" :value="user.userId" />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="5" v-if="!isIndexComponent">
                <el-form-item label="状态" prop="status">
                  <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                    <el-option label="待提交" value="0" />
                    <el-option label="待审核" value="1" />
                    <el-option label="审核成功" value="2" />
                    <el-option label="审核失败" value="3" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="7">
                <el-form-item>
                  <el-button type="primary" icon="Search" @click="handleQuery"> 搜索 </el-button>
                  <el-button icon="Refresh" @click="resetQuery"> 重置 </el-button>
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
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border show-overflow-tooltip :data="purchaseOrderList" @row-click="handleRowClick">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="采购单号" align="center" prop="code" />
        <el-table-column label="采购金额" align="center" prop="amount"> </el-table-column>
        <el-table-column label="采购日期" align="center" prop="purchaseTime" />
        <el-table-column label="状态" align="center" prop="statusName"> </el-table-column>
        <el-table-column label="负责人" align="center" prop="purchaserName" />
        <el-table-column label="供应站" align="center" prop="shopName" />
        <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip />
        <el-table-column label="创建人" align="center" prop="preparedName" />
        <el-table-column label="操作" align="left" fixed="right" class-name="small-padding fixed-width" width="160">
          <template #default="scope">
            <!-- 0-待提交；1-待审核；2-审核成功；3-审核失败 -->
            <el-tooltip content="编辑" placement="top" v-if="scope.row.status === 0">
              <el-button link type="primary" @click="handleOperation(scope.row, 'edit')">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="提交" placement="top" v-if="scope.row.status === 0">
              <el-button link type="primary" @click="handleOperation(scope.row, 'commit')">提交</el-button>
            </el-tooltip>

            <el-tooltip content="审核" placement="top" v-if="scope.row.status === 1 && scope.row.pendingApprovalTaskId">
              <el-button link type="primary" @click="handleOperation(scope.row, 'audit')">审核</el-button>
            </el-tooltip>

            <el-tooltip content="详情" placement="top" v-if="scope.row.status === 2 || scope.row.status === 3">
              <el-button link type="primary" @click="handleOperation(scope.row, 'detail')"> 详情</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top" v-if="scope.row.status === 0">
              <el-button link type="danger" @click="handleOperation(scope.row, 'delete')">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改采购单对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body>
      <el-form ref="purchaseOrderFormRef" :model="form" :rules="rules" label-width="auto" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购负责人" prop="purchaserName">
              <el-input v-model="form.purchaserName" placeholder="请输入采购负责人" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人电话" prop="purchaseTel">
              <el-input v-model="form.purchaseTel" placeholder="请输入负责人电话" :disabled="dialog.type === 'detail' || dialog.type === 'audit'" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应站" prop="shopId">
              <el-select v-model="form.shopId" clearable placeholder="请选择" :disabled="dialog.type === 'detail' || dialog.type === 'audit'">
                <el-option v-for="item in deptList" :key="item.userId" :label="item.deptName" :value="item.deptId" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购日期" prop="purchaseTime">
              <el-date-picker
                v-model="form.purchaseTime"
                type="datetime"
                placeholder="请选择采购日期"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
                :disabled="dialog.type === 'detail' || dialog.type === 'audit'"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="form.supplierId" placeholder="请选择供应商" :disabled="dialog.type === 'detail' || dialog.type === 'audit'">
                <el-option v-for="supplier in productSupplierList" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark">
              <el-input
                v-model="form.remark"
                type="textarea"
                :rows="1"
                placeholder="请输入备注"
                :disabled="dialog.type === 'detail' || dialog.type === 'audit'"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <SplitTitle title="采购产品" class="mb-[16px]" showRight :fontBold="false">
          <template #right>
            <el-button type="primary" v-if="dialog.type !== 'detail' && dialog.type !== 'audit'" icon="Plus" @click="handleSelectProduct"
              >选择产品</el-button
            ></template
          >
        </SplitTitle>
        <el-table :data="form.items || []" border style="width: 100%">
          <el-table-column label="产品编号" align="center" prop="code" />
          <el-table-column label="产品名称" align="center" prop="name" />
          <el-table-column label="规格型号" align="center" prop="spec" />
          <el-table-column label="计量单位" align="center" prop="unit" />
          <el-table-column label="采购数量" align="center" prop="quantity">
            <template #default="scope">
              <el-input-number
                v-if="dialog.type === 'add' || dialog.type === 'edit'"
                v-model="scope.row.quantity"
                :min="0"
                size="small"
                @change="updateTotal(scope.row)"
              ></el-input-number>
              <span v-else>{{ scope.row.quantity }}</span>
            </template>
          </el-table-column>
          <el-table-column label="采购单价" align="center" prop="price">
            <template #default="scope">
              <el-input-number
                v-if="dialog.type === 'add' || dialog.type === 'edit'"
                v-model="scope.row.price"
                :min="0"
                size="small"
                @change="updateTotal(scope.row)"
              ></el-input-number>
              <span v-else>{{ scope.row.price }}</span>
            </template>
          </el-table-column>
          <el-table-column label="最终成交价" align="center">
            <template #default="scope">
              <span> ¥{{ (scope.row.finalPrice || 0).toLocaleString() }} </span>
            </template>
          </el-table-column>

          <el-table-column label="操作" align="center" width="auto" v-if="dialog.type !== 'detail' && dialog.type !== 'audit'">
            <template #default="scope">
              <el-button link type="danger" @click="handleDeleteItem(scope.$index, scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <template v-if="dialog.type == 'audit'">
          <el-form-item label="审核结果" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="true">通过</el-radio>
              <el-radio :value="false">不通过</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="审核意见" prop="comment">
            <el-input v-model="form.comment" type="textarea" :rows="3" placeholder="请输入备注" />
          </el-form-item>
        </template>

        <template v-if="dialog.type === 'detail' && auditInfoList.length > 0">
          <el-form-item label="审核信息" prop="remark">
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
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" v-if="dialog.type !== 'detail'">确 定</el-button>
          <el-button @click="cancel">{{ dialog.type === 'detail' ? '关 闭' : '取 消' }}</el-button>
        </div>
      </template>
    </el-dialog>
    <ProductTreeSelect v-model="productDialogVisible" @selection-change="onProductSelect" />
  </div>
</template>

<script setup name="PurchaseManage" lang="ts">
import {
  getPurchaseOrderList,
  getPurchaseOrderDetail,
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  deletePurchaseOrderItem,
  auditCommitPurchaseOrder
} from '@/api/storeManage/purchaseManage/index';
import { PurchaseOrderForm, PurchaseOrderQuery, PurchaseOrderVO, BizPurchaseOrderItemBo } from '@/api/storeManage/purchaseManage/types';
import { listDept, getDept } from '@/api/system/dept/index';
import { getProductSupplierList } from '@/api/erp/productSupplier/index';
import { processTaskApprove, processTaskReject, processTaskAuditinfo } from '@/api/system/processManage/index';
import { listUserByRole } from '@/api/system/user/index';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { audit_info_status, order_status, gas_usage } = toRefs(proxy?.useDict('audit_info_status', 'order_status', 'gas_usage'));
import { selectDictLabel } from '@/utils/ruoyi';
import { useUserStore } from '@/store/modules/user';
const userStore = useUserStore();
const route = useRoute();

const currentRow = ref<PurchaseOrderVO>(null);
const purchaseOrderList = ref<PurchaseOrderVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const purchaseOrderFormRef = ref<ElFormInstance>();
const deptList = ref<any[]>([]);
const shopMap = ref(new Map());
const productSupplierList = ref([]);
const userList = ref<any[]>([]);
const productDialogVisible = ref(false);
const auditInfoList = ref<any[]>([]);

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});
const tabList = ref([
  { title: '待提交', status: '0' },
  { title: '待我审核', status: '1' }
]);
const activeTabIndex = ref(0);

const initFormData: PurchaseOrderForm = {
  purchaserId: undefined,
  purchaseTel: '',
  purchaseTime: '',
  remark: '',
  shopId: undefined,
  supplierId: undefined,
  comment: '',
  status: null,
  items: []
};

const data = reactive<PageData<PurchaseOrderForm & { purchaserName?: string; shopName?: string; supplierName?: string }, PurchaseOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    purchaserId: '',
    pageNum: 1,
    pageSize: 30,
    code: '',
    purchaserName: '',
    status: ''
  },
  rules: {
    purchaserId: [{ required: true, message: '采购负责人不能为空', trigger: 'blur' }],
    purchaseTel: [{ required: true, message: '负责人电话不能为空', trigger: 'blur' }],
    shopId: [{ required: true, message: '供应站不能为空', trigger: 'blur' }],
    purchaseTime: [{ required: true, message: '采购日期不能为空', trigger: 'change' }],
    supplierId: [{ required: true, message: '供应商不能为空', trigger: 'blur' }],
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

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: '',
  type: ''
});

const handleRowClick = (row: PurchaseOrderVO) => {
  currentRow.value = row;
};

/** 查询采购单列表 */
const getList = async () => {
  loading.value = true;
  const res = await getPurchaseOrderList(queryParams.value);
  purchaseOrderList.value = (res as any).rows || [];
  total.value = (res as any).total || 0;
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

/** 新增按钮操作 */
const handleOperation = async (row: PurchaseOrderVO, type: string) => {
  dialog.value.type = type;
  const TITLE_MAP: Record<string, string> = {
    edit: '修改采购单',
    audit: '审核采购单',
    detail: '采购单详情'
  };
  // 清空审核信息列表
  auditInfoList.value = [];
  if (type == 'add') {
    await getDepList();
    await getSupplierList();
    await userStore.getInfo();
    dialog.value.title = '添加采购单';
    form.value = {
      ...initFormData,
      purchaserId: userStore.userId,
      purchaserName: userStore.nickname,
      purchaseTel: userStore.phone
    };
    form.value.items = [];
    dialog.value.visible = true;
  } else if (type === 'edit' || type === 'audit' || type === 'detail') {
    await getDepList();
    await getSupplierList();
    dialog.value.visible = true;
    dialog.value.title = TITLE_MAP[type] ?? '';
    const res = await getPurchaseOrderDetail(row.id!);
    const data = (res as any).data || (res as any).rows || row;

    // 确保 items 中的 quantity 和 price 是数字类型
    const items = (data.items || []).map((item: any) => ({
      ...item,
      quantity: Number(item.quantity) || 0,
      price: Number(item.price) || 0,
      finalPrice: Number(item.finalPrice) || 0,
      code: item.commodityCode, // 产品编号
      name: item.commodityName // 产品名称
    }));

    form.value = {
      ...data,
      purchaserId: data.purchaserId,
      purchaseTel: data.purchaserTel,
      purchaseTime: data.purchaseTime,
      remark: data.remark,
      shopId: data.shopId,
      supplierId: data.supplierId,
      items: items || []
    };
    // 用于显示的名称字段
    form.value.purchaserName = data.purchaserName;
    form.value.shopName = data.shopName;
    form.value.supplierName = data.supplierName;
    console.log('返回的详情信息', form.value);

    // 如果是详情页面，获取审核信息
    if (type === 'detail' && data.auditInstanceId) {
      await getAuditInfo(data.auditInstanceId);
    }
    dialog.value.visible = true;
  } else if (type === 'delete') {
    await proxy?.$modal.confirm('确认删除该采购单？');
    await deletePurchaseOrder(row.id);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } else if (type === 'commit') {
    await auditCommitPurchaseOrder(row.id);
    proxy?.$modal.msgSuccess('提交成功');
    getList();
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

/** 提交表单 */
const submitForm = () => {
  purchaseOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (!form.value.items.length) {
        proxy?.$modal.msgWarning('请至少选择一个产品');
        return;
      }
      for (let i = 0; i < form.value.items.length; i++) {
        const item = form.value.items[i];
        if (item.quantity === undefined || item.quantity === null || item.quantity === '') {
          proxy?.$modal.msgWarning(`第 ${i + 1} 行，采购数量未填写`);
          return;
        }
        if (item.price === undefined || item.price === null || item.price === '') {
          proxy?.$modal.msgWarning(`第 ${i + 1} 行，采购单价未填写`);
          return;
        }
      }
      const submitData: PurchaseOrderForm = {
        id: form.value.id,
        purchaserId: form.value.purchaserId,
        purchaseTel: form.value.purchaseTel,
        purchaseTime: form.value.purchaseTime,
        remark: form.value.remark,
        shopId: form.value.shopId,
        supplierId: form.value.supplierId,
        items: form.value.items
      };

      if (form.value.id && dialog.value.type === 'edit') {
        await updatePurchaseOrder(submitData);
        proxy?.$modal.msgSuccess('修改成功');
      } else if (form.value.id && dialog.value.type === 'audit') {
        const params = {
          id: currentRow.value.pendingApprovalTaskId,
          comment: form.value.comment
        };
        form.value.status ? await processTaskApprove(params) : await processTaskReject(params);
        proxy?.$modal.msgSuccess('审核成功');
      } else {
        await addPurchaseOrder(submitData);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.value.visible = false;
      getList();
    }
  });
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  purchaseOrderFormRef.value?.resetFields();
  loading.value = false;
};

/** 选择产品 */
const handleSelectProduct = async () => {
  productDialogVisible.value = true;
};

/** 删除采购项 */
const handleDeleteItem = (index: number, row: PurchaseOrderVO) => {
  if (form.value.items.length) {
    if (row.id) {
      deletePurchaseOrderItem(row.id);
    }
    form.value.items.splice(index, 1);
  }
};

/** 查询商品供应商列表 */
const getSupplierList = async () => {
  try {
    const res = await getProductSupplierList();
    productSupplierList.value = res.rows || [];
    total.value = res.total;
    console.log('商品供应商列表返回==', productSupplierList.value);
  } catch (error) {
    console.error('获取商品供应商列表失败:', error);
  } finally {
  }
};

/** 查询部门列表 */
const getDepList = async () => {
  const res = await listDept();
  if (res.data) {
    const stations = res.data.filter((item) => item.deptCategory === 'SHOP');
    deptList.value = stations;
    // 构建 Map
    shopMap.value = new Map(deptList.value.map((item) => [String(item.deptId), item.deptName]));
    console.log('部门列表返回==', deptList.value);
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

const updateTotal = (row) => {
  row.finalPrice = (row.quantity || 0) * (row.price || 0);
};

const onProductSelect = (list: BizPurchaseOrderItemBo[]) => {
  console.log('父组件收到的选中产品：', list);
  if (!list.length) {
    form.value.items = [];
  }
  list.forEach((product) => {
    const existingItem = form.value.items?.find((item) => item.commoditySpecId === product.id);
    if (!existingItem) {
      form.value.items.push({
        commoditySpecId: product.id,
        code: product.code, // 产品编号
        name: product.name, // 产品名称
        spec: product.spec, // 规格型号
        unit: product.unit, // 计量单位

        quantity: product.quantity || 0, // 默认数量
        price: Number(product.price) || 0, //价格
        finalPrice: (Number(product.price) || 0) * 1 // 最终成交价
      });
    }
  });
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

const activeTabItem = computed(() => {
  return tabList.value[activeTabIndex.value];
});

const onChangeTab = async (index: number) => {
  activeTabIndex.value = index;
  queryParams.value.status = tabList.value[index].status;
  queryParams.value.pendingMyApproval = index === 1;
  await getList();
};

onMounted(async () => {
  if (isIndexComponent.value) {
    queryParams.value.status = activeTabItem.value.status;
  }
  await getUserList();
  await getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}

.el-dialog .el-dialog__body {
  height: 600px !important;
}
.tab-wrap {
  border-bottom: 1px solid #eee;
}
.tab-item {
  padding: 8px 16px;
  position: relative;
  cursor: pointer;
  &.active {
    color: #4daee1;
    &:after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 2px;
      background: #4daee1;
    }
  }
}
.border {
  border: 1px solid #eee;
}
.border-right {
  border-right: 1px solid #eee;
}
.bg-white {
  background-color: #fff;
}
</style>
