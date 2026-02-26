<template>
  <div class="container-view">
    <div class="head">
      <div class="head-title">{{ pageTitle }}</div>
      <div class="head-operate">
        <el-button @click="cancel">{{ operationType === 'detail' ? '关 闭' : '取 消' }}</el-button>
        <el-button type="primary" @click="submitForm" v-if="operationType !== 'detail'">保 存</el-button>
      </div>
    </div>

    <div class="body" v-loading="loading">
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <!-- 基础信息 -->
        <el-card shadow="never" class="mb-[16px]">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="模板名称" prop="templateName">
                <el-input v-model="form.templateName" placeholder="请输入模板名称" :disabled="operationType === 'detail'" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="模板状态" prop="status">
                <el-radio-group v-model="form.status">
                  <el-radio :value="1">启用</el-radio>
                  <el-radio :value="0">禁用</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" :disabled="operationType === 'detail'" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 订单 -->
        <el-card shadow="never" class="mb-[16px]">
          <template #header>
            <SplitTitle title="订单提成模版" :show-right="true" :show-icon="true" :fontBold="false">
              <template #icon>
                <el-switch
                  v-if="expandMap.order === 1"
                  v-model="uiOrderEnabled"
                  :disabled="operationType === 'detail'"
                  class="ml-10px"
                  inline-prompt
                  active-text="启用"
                  inactive-text="停用"
                  :active-value="1"
                  :inactive-value="0"
                  @change="(val: any) => (expandMap.order = val)"
                />
                <span v-else></span>
              </template>
              <template #right>
                <el-icon class="cursor-pointer" size="20px" @click="toggleExpand('order')">
                  <Remove color="#f56c6c" v-if="expandMap.order === 1" />
                  <CirclePlus color="#3d76f9" v-else />
                </el-icon>
              </template>
            </SplitTitle>
          </template>

          <div v-show="uiOrderEnabled === 1 && expandMap.order === 1">
            <el-table :data="displayData.orderItems" border>
              <el-table-column label="订单类型" align="center" prop="itemName" />
              <el-table-column label="完成数量" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.quantity }} {{ getBizCodeUnit(scope.row.bizCode) }}</div>
                  <el-input v-else v-model.number="scope.row.quantity" type="number" min="0">
                    <template #append>{{ getBizCodeUnit(scope.row.bizCode) }}</template>
                  </el-input>
                </template>
              </el-table-column>
              <el-table-column label="获得提成（元）" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.amount }} 元</div>
                  <el-input v-else v-model.number="scope.row.amount" type="number" min="0"><template #append>元</template></el-input>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.remark }}</div>
                  <el-input v-else v-model="scope.row.remark" placeholder="请输入备注" />
                </template>
              </el-table-column>
              <el-table-column label="状态" align="center" width="100">
                <template #default="scope">
                  <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" :disabled="operationType === 'detail'" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>

        <!-- 工单 -->
        <el-card shadow="never" class="mb-[16px]">
          <template #header>
            <SplitTitle title="工单提成模版" :show-right="true" :show-icon="true" :fontBold="false">
              <template #icon>
                <el-switch
                  v-if="expandMap.workOrder === 1"
                  v-model="uiWorkOrderEnabled"
                  :disabled="operationType === 'detail'"
                  class="ml-10px"
                  inline-prompt
                  active-text="启用"
                  inactive-text="停用"
                  :active-value="1"
                  :inactive-value="0"
                  @change="(val: any) => (expandMap.workOrder = val)"
                />
                <span v-else></span>
              </template>
              <template #right>
                <el-icon class="cursor-pointer" size="20px" @click="toggleExpand('workOrder')">
                  <Remove color="#f56c6c" v-if="expandMap.workOrder === 1" />
                  <CirclePlus color="#3d76f9" v-else />
                </el-icon>
              </template>
            </SplitTitle>
          </template>

          <div v-show="uiWorkOrderEnabled === 1 && expandMap.workOrder === 1">
            <el-table :data="displayData.workOrderItems" border>
              <el-table-column label="工单类型" align="center" prop="itemName" />
              <el-table-column label="完成数量" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.quantity }} 单</div>
                  <el-input v-else v-model.number="scope.row.quantity" type="number" min="0"><template #append>单</template></el-input>
                </template>
              </el-table-column>
              <el-table-column label="获得提成（元）" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.amount }} 元</div>
                  <el-input v-else v-model.number="scope.row.amount" type="number" min="0"><template #append>元</template></el-input>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.remark }}</div>
                  <el-input v-else v-model="scope.row.remark" placeholder="请输入备注" />
                </template>
              </el-table-column>
              <el-table-column label="状态" align="center" width="100">
                <template #default="scope">
                  <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" :disabled="operationType === 'detail'" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>

        <!-- 投诉 -->
        <el-card shadow="never">
          <template #header>
            <SplitTitle title="投诉扣款模版" :show-right="true" :show-icon="true" :fontBold="false">
              <template #icon>
                <el-switch
                  v-if="expandMap.complaint === 1"
                  v-model="uiComplaintEnabled"
                  :disabled="operationType === 'detail'"
                  class="ml-10px"
                  inline-prompt
                  active-text="启用"
                  inactive-text="停用"
                  :active-value="1"
                  :inactive-value="0"
                  @change="(val: any) => (expandMap.complaint = val)"
                />
                <span v-else></span>
              </template>
              <template #right>
                <el-icon class="cursor-pointer" size="20px" @click="toggleExpand('complaint')">
                  <Remove color="#f56c6c" v-if="expandMap.complaint === 1" />
                  <CirclePlus color="#3d76f9" v-else />
                </el-icon>
              </template>
            </SplitTitle>
          </template>

          <div v-show="uiComplaintEnabled === 1 && expandMap.complaint === 1">
            <el-table :data="displayData.complaintItems" border>
              <el-table-column label="投诉类型" align="center" prop="itemName" />
              <el-table-column label="收到数量" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.quantity }} 次</div>
                  <el-input v-else v-model.number="scope.row.quantity" type="number" min="0"><template #append>次</template></el-input>
                </template>
              </el-table-column>
              <el-table-column label="扣款（元）" align="center" width="200">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.amount }} 元</div>
                  <el-input v-else v-model.number="scope.row.amount" type="number" min="0"><template #append>元</template></el-input>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center">
                <template #default="scope">
                  <div v-if="operationType === 'detail'">{{ scope.row.remark }}</div>
                  <el-input v-else v-model="scope.row.remark" placeholder="请输入备注" />
                </template>
              </el-table-column>
              <el-table-column label="状态" align="center" width="100">
                <template #default="scope">
                  <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" :disabled="operationType === 'detail'" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import SplitTitle from '@/components/SplitTitle/index.vue';
import { getDeductTemplateDetail, addDeductTemplate, updateDeductTemplate } from '@/api/system/deductTemplateSet/index';
import { DeductTemplateForm, BizCommissionTemplateItem } from '@/api/system/deductTemplateSet/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const COMMISSION_TYPES = {
  ORDER: 1,
  WORK_ORDER: 2,
  COMPLAINT: 3
};

const BIZ_CODE_MAP = {
  // 订单
  'order_cylinder': { itemName: '钢瓶订单', commissionType: COMMISSION_TYPES.ORDER, unit: '瓶' },
  'order_accessory': { itemName: '配件订单', commissionType: COMMISSION_TYPES.ORDER, unit: '单' },

  // 工单
  'gas_account_precheck': { itemName: '开户初审工单', commissionType: COMMISSION_TYPES.WORK_ORDER, unit: '单' },
  'gas_account_close': { itemName: '退户工单', commissionType: COMMISSION_TYPES.WORK_ORDER, unit: '单' },
  'bottle_recycle': { itemName: '废瓶回收工单', commissionType: COMMISSION_TYPES.WORK_ORDER, unit: '单' },
  'bottle_rental': { itemName: '钢瓶租赁工单', commissionType: COMMISSION_TYPES.WORK_ORDER, unit: '单' },
  'bottle_return': { itemName: '钢瓶退瓶工单', commissionType: COMMISSION_TYPES.WORK_ORDER, unit: '单' },

  // 投诉
  'complaint_attitude': { itemName: '态度/服务差', commissionType: COMMISSION_TYPES.COMPLAINT, unit: '次' },
  'complaint_no_upstairs': { itemName: '钢瓶没送上楼', commissionType: COMMISSION_TYPES.COMPLAINT, unit: '次' },
  'complaint_slow': { itemName: '速度慢', commissionType: COMMISSION_TYPES.COMPLAINT, unit: '次' },
  'complaint_wrong_item': { itemName: '错漏商品/配件', commissionType: COMMISSION_TYPES.COMPLAINT, unit: '次' },
  'complaint_other': { itemName: '其他', commissionType: COMMISSION_TYPES.COMPLAINT, unit: '次' }
};

// 页面状态
const loading = ref(false);
const operationType = ref(route.query.type as string);
const pageTitle = computed(() => {
  if (operationType.value === 'add') return '新增提成模版';
  if (operationType.value === 'edit') return '编辑提成模版';
  if (operationType.value === 'detail') return '详情提成模版';
  return '';
});

const formRef = ref<ElFormInstance>();

// 展开/折叠状态
const expandMap = reactive<any>({
  order: 1,
  workOrder: 1,
  complaint: 1
});

// 表单数据
const form = reactive<DeductTemplateForm>({
  templateName: '',
  remark: '',
  status: 1,
  orderEnabled: 1,
  workOrderEnabled: 1,
  complaintEnabled: 1,
  items: []
});

// UI 层使用数值开关
const uiOrderEnabled = ref<number>(1);
const uiWorkOrderEnabled = ref<number>(1);
const uiComplaintEnabled = ref<number>(1);

// 页面显示数据（分类后的数据）
const displayData = reactive({
  orderItems: [] as BizCommissionTemplateItem[],
  workOrderItems: [] as BizCommissionTemplateItem[],
  complaintItems: [] as BizCommissionTemplateItem[]
});

const rules = {
  templateName: [{ required: true, message: '模板名称不能为空', trigger: 'blur' }],
  remark: [{ required: true, message: '备注不能为空', trigger: 'blur' }]
};

/**
 * 根据bizCode获取单位
 */
const getBizCodeUnit = (bizCode: string): string => {
  return BIZ_CODE_MAP[bizCode as keyof typeof BIZ_CODE_MAP]?.unit || '';
};

/**
 * 将接口返回的items数组分类到显示数据中
 */
const classifyItems = (items: BizCommissionTemplateItem[]) => {
  displayData.orderItems = [];
  displayData.workOrderItems = [];
  displayData.complaintItems = [];

  items.forEach((item) => {
    const itemCopy = { ...item };
    if (item.commissionType === COMMISSION_TYPES.ORDER) {
      displayData.orderItems.push(itemCopy);
    } else if (item.commissionType === COMMISSION_TYPES.WORK_ORDER) {
      displayData.workOrderItems.push(itemCopy);
    } else if (item.commissionType === COMMISSION_TYPES.COMPLAINT) {
      displayData.complaintItems.push(itemCopy);
    }
  });
};

/**
 * 获取默认的初始项目列表
 */
const getDefaultItems = (): BizCommissionTemplateItem[] => {
  return [
    // 订单
    {
      commissionType: COMMISSION_TYPES.ORDER,
      bizCode: 'order_cylinder',
      itemName: '钢瓶订单',
      quantity: 0,
      quantityUnit: '瓶',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.ORDER,
      bizCode: 'order_accessory',
      itemName: '配件订单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    // 工单
    {
      commissionType: COMMISSION_TYPES.WORK_ORDER,
      bizCode: 'gas_account_precheck',
      itemName: '开户初审工单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.WORK_ORDER,
      bizCode: 'gas_account_close',
      itemName: '退户工单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.WORK_ORDER,
      bizCode: 'bottle_recycle',
      itemName: '废瓶回收工单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.WORK_ORDER,
      bizCode: 'bottle_rental',
      itemName: '钢瓶租赁工单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.WORK_ORDER,
      bizCode: 'bottle_return',
      itemName: '钢瓶退瓶工单',
      quantity: 0,
      quantityUnit: '单',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    // 投诉
    {
      commissionType: COMMISSION_TYPES.COMPLAINT,
      bizCode: 'complaint_attitude',
      itemName: '态度/服务差',
      quantity: 0,
      quantityUnit: '次',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.COMPLAINT,
      bizCode: 'complaint_no_upstairs',
      itemName: '钢瓶没送上楼',
      quantity: 0,
      quantityUnit: '次',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.COMPLAINT,
      bizCode: 'complaint_slow',
      itemName: '速度慢',
      quantity: 0,
      quantityUnit: '次',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.COMPLAINT,
      bizCode: 'complaint_wrong_item',
      itemName: '错漏商品/配件',
      quantity: 0,
      quantityUnit: '次',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    },
    {
      commissionType: COMMISSION_TYPES.COMPLAINT,
      bizCode: 'complaint_other',
      itemName: '其他',
      quantity: 0,
      quantityUnit: '次',
      amount: 0,
      amountUnit: '元',
      status: 1,
      remark: ''
    }
  ];
};

const toggleExpand = (key: 'order' | 'workOrder' | 'complaint') => {
  expandMap[key] = expandMap[key] === 1 ? 0 : 1;
  if (key === 'order') uiOrderEnabled.value = expandMap[key];
  if (key === 'workOrder') uiWorkOrderEnabled.value = expandMap[key];
  if (key === 'complaint') uiComplaintEnabled.value = expandMap[key];
};

/** 获取详情 */
const getDetail = async (id: string | number) => {
  loading.value = true;
  try {
    const res = await getDeductTemplateDetail(id);
    const data = res.data;

    // 更新表单数据
    Object.assign(form, {
      id: data.id,
      templateName: data.templateName,
      remark: data.remark,
      status: data.status,
      orderEnabled: data.orderEnabled,
      workOrderEnabled: data.workOrderEnabled,
      complaintEnabled: data.complaintEnabled,
      createBy: data.createBy,
      createDept: data.createDept,
      createTime: data.createTime,
      updateBy: data.updateBy,
      updateTime: data.updateTime,
      items: data.items || []
    });
    // 同步 UI 开关
    uiOrderEnabled.value = data.orderEnabled === 1 ? 1 : 0;
    uiWorkOrderEnabled.value = data.workOrderEnabled === 1 ? 1 : 0;
    uiComplaintEnabled.value = data.complaintEnabled === 1 ? 1 : 0;
    // 分类显示数据
    classifyItems(data.items || []);

    // 初始化展开状态
    expandMap.order = data.orderEnabled === 1 ? 1 : 0;
    expandMap.workOrder = data.workOrderEnabled === 1 ? 1 : 0;
    expandMap.complaint = data.complaintEnabled === 1 ? 1 : 0;
  } catch (error) {
    console.error('获取详情失败:', error);
    proxy?.$modal.msgError('获取详情失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 合并显示数据到接口格式
 */
const mergeDisplayDataToForm = () => {
  const mergedItems: BizCommissionTemplateItem[] = [];
  // 只有 UI 启用（值为 1）的项目才会被提交
  if (uiOrderEnabled.value === 1) {
    mergedItems.push(...displayData.orderItems);
  }
  if (uiWorkOrderEnabled.value === 1) {
    mergedItems.push(...displayData.workOrderItems);
  }
  if (uiComplaintEnabled.value === 1) {
    mergedItems.push(...displayData.complaintItems);
  }
  form.orderEnabled = uiOrderEnabled.value === 1 ? 1 : 0;
  form.workOrderEnabled = uiWorkOrderEnabled.value === 1 ? 1 : 0;
  form.complaintEnabled = uiComplaintEnabled.value === 1 ? 1 : 0;

  form.items = mergedItems;
};

/** 提交表单 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // 合并分类数据到items
      mergeDisplayDataToForm();

      loading.value = true;
      try {
        if (form.id) {
          await updateDeductTemplate(form);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await addDeductTemplate(form);
          proxy?.$modal.msgSuccess('新增成功');
        }
        cancel();
      } catch (error) {
        console.error('提交失败:', error);
      } finally {
        loading.value = false;
      }
    }
  });
};

/** 取消/返回 */
const cancel = () => {
  router.back();
};

onMounted(async () => {
  if (route.query.id) {
    // 编辑或查看详情
    await getDetail(route.query.id as string);
  } else {
    // 新增，初始化默认数据
    form.items = getDefaultItems();
    // 新增默认 UI 启用（1）
    uiOrderEnabled.value = 1;
    uiWorkOrderEnabled.value = 1;
    uiComplaintEnabled.value = 1;
    // 同步后端 numeric 字段为 1
    form.orderEnabled = 1;
    form.workOrderEnabled = 1;
    form.complaintEnabled = 1;
    classifyItems(form.items);
  }
});
</script>

<style scoped lang="scss">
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
    margin-bottom: 16px;
    .head-title {
      font-size: 18px;
    }
  }
  .body {
    height: 100vh;
    overflow: hidden;
    overflow-y: scroll;
  }

  :deep(.el-card) {
    .el-card__header {
      padding: 10px 16px;
    }
  }
}

.ml-10px {
  margin-left: 10px;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
