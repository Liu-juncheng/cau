<template>
  <el-dialog :title="title" :model-value="visible" :width="width" append-to-body @close="cancel">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="auto" label-position="top" v-loading="loading">
      <!-- 工单的处理/详情/废弃 -->
      <template v-if="onlyDisposeAndDetail">
        <FormHeaderInfo>
          <template #left>
            <el-button type="primary" link>{{ displayOrderName }}</el-button>
          </template>
          <template #right>
            <el-tag :type="workOrderStatusTagMap[row.status]"> {{ selectDictLabel(order_status, row.status) }} </el-tag>
          </template>
        </FormHeaderInfo>
        <CustomerInfoForm
          v-model="form"
          :gas-usage="gas_usage"
          :user-list="userList"
          :operationType="type"
          :orderType="row.orderType"
          :gasUsageDisabled="gasUsageDisabled"
          :cascaderOptions="cascaderOptions"
          :cascaderProps="cascaderProps"
        />
        <WorkOrderInfoForm v-model="form" :user-list="userList" :recheck-status="recheckStatus" :operationType="type" :orderType="row.orderType" />
      </template>

      <!--指派/分配站点/废弃 -->
      <template v-if="isAssign || isAllocation || isAbandon">
        <el-row :gutter="30" class="pb-[16px]" v-if="isAssign">
          <el-col>
            <el-form-item label="指派人员" prop="handlerId">
              <el-select v-model="form.handlerId" clearable placeholder="请选择">
                <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="String(item.userId)" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30" class="pb-[16px]" v-else-if="isAllocation">
          <el-col>
            <el-form-item label="分配站点">
              <el-select v-model="form.shopId" clearable placeholder="请选择">
                <el-option v-for="item in deptList" :key="item.id" :label="item.shopName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30" class="pb-[16px]" v-else>
          <el-col>
            <el-form-item label="废弃原因" prop="reason">
              <el-input v-model="form.reason" spans="4" type="textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </template>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">关 闭</el-button>
        <template v-if="type !== OperationType.Detail">
          <el-button type="primary" @click="submitForm" v-if="type !== OperationType.Detail">
            {{ submitButtonText }}
          </el-button>
        </template>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits } from 'vue';
import {
  getWorkOrderDetail,
  assignWorkOrder,
  batchAssignWorkOrder,
  preCheckComplete,
  recheckComplete,
  recheckFlowComplete,
  bottleRecycleItemsUpdate,
  bottleRecycleItemsComplete,
  bottleReturnItemsUpdate,
  bottleReturnComplete,
  bottleCloseComplete,
  accessoryWorkOrderSave,
  discardWorkOrder,
  orderAssignShop,
  areaTree
} from '@/api/infoManage/workOrderManage/index';
import {
  workOrderForm,
  OperationType,
  WorkOrderType,
  workOrderTypeName,
  recheckStatus,
  WorkOrderStatus,
  operationTypeName,
  WorkOrderTypeMap,
  workOrderVO
} from '@/api/infoManage/workOrderManage/types';
import { getAccount } from '@/api/infoManage/clientManage/index';
import SplitTitle from '@/components/SplitTitle/index.vue';
import FormHeaderInfo from '@/components/FormHeaderInfo/index.vue';
import WorkOrderInfoForm from './workOrderInfoForm.vue';
import CustomerInfoForm from './customerInfoForm.vue';

import { selectDictLabel } from '@/utils/ruoyi';

import { listWorkerArea } from '@/api/system/workerAreaDivision/index';
import { workerAreaVO, workerAreaQuery } from '@/api/system/workerAreaDivision/types';
import { listStoreArea } from '@/api/system/storeAreaDivision/index';

import { getRetirementReservationList } from '@/api/businessReservation/retirementReservation/index';
import { getBottleReturnRecordList } from '@/api/businessReservation/bottleReturn/index';
import { getScrapBottleRecoveryList } from '@/api/businessReservation/scrapBottleRecovery/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_status, gas_usage } = toRefs(proxy?.useDict('order_status', 'gas_usage'));

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  // 当前行数据
  row: {
    type: Object,
    default: () => ({})
  },
  // 表单操作类型
  type: {
    type: String,
    default: ''
  },
  // 是否批量指派
  multipleAssign: {
    type: Boolean,
    default: false
  },
  // 多选列表
  selectionList: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:visible', 'refresh']);

const formRef = ref<ElFormInstance>();
const loading = ref(false);
const userList = ref<workerAreaVO[]>([]);
const deptList = ref<any[]>([]);
const gasUsageDisabled = ref(true);

const initFormData: workOrderForm = {
  id: undefined,
  orderType: '',
  handlerId: '',
  workOrderId: '',
  courierId: '',
  inspectorId: '',
  orderNo: '',
  householderName: '',
  contactMobile: '',
  idCardNo: '',
  legalPersonName: '',
  cityCode: '',
  cityName: '',
  districtCode: '',
  districtName: '',
  streetCode: '',
  streetName: '',
  villageCode: '',
  villageName: '',
  areaPathIds: [],
  areaFullName: '',
  items: [],
  signFileUrl: '',
  addressDetail: '',
  gasUsageName: '',
  companyName: '',
  creditCode: '',
  cutOffValvePhoto: '',
  flameProtectionPhoto: '',
  reason: '',
  floor: '',
  status: null,
  shopId: null,
  customerSignFile: '',
  recycleReceiptFile: '', //废瓶回收的单据文件url
  returnReceiptFile: '', //退瓶单据文件url
  closeReceiptFile: '', //退户单据文件url
  handlerName: '',
  latitude: '',
  longitude: '',
  createTime: '',
  locations: '',
  completeTime: ''
};

const form = ref<workOrderForm>({ ...initFormData });
// const form = ref({ ...initFormData });

const rules = {
  handlerId: [{ required: true, message: '人员不能为空', trigger: 'blur' }],
  reason: [{ required: true, message: '废弃原因不能为空', trigger: 'change' }],
  customerSignFile: [{ required: true, message: '客户签字不能为空', trigger: 'change' }]
  // recycleReceiptFile: [{ required: true, message: '回收单据不能为空', trigger: 'change' }],
  // closeReceiptFile: [{ required: true, message: '退户单据不能为空', trigger: 'change' }]
};

// 处理和详情表单
const onlyDisposeAndDetail = computed(() => {
  const excludedDialogTypes = ['Abandon', 'Assign', 'Allocation'];
  return !excludedDialogTypes.includes(props.type);
});

const isDispose = computed(() => props.type === OperationType.Dispose); //处理
const isDetail = computed(() => props.type === OperationType.Detail); //详情
const isAssign = computed(() => props.type === OperationType.Assign); //指派人员
const isAllocation = computed(() => props.type === OperationType.Allocation); //分配站点
const isAbandon = computed(() => props.type === OperationType.Abandon); //废弃

const width = computed(() => (['Assign', 'Abandon', 'Allocation'].includes(props.type) ? '30%' : '60%'));
const title = computed(() => operationTypeName[props.type] || '工单');
const displayOrderName = computed(() => `${workOrderTypeName[props.row.orderType] + ':'} ${props.row.orderNo}`);
const submitButtonText = computed(() => {
  if (props.row?.orderType === WorkOrderType.GAS_ACCOUNT_RECHECK && props.type === OperationType.Dispose && !form.value.auditPass) {
    return '流 转';
  }
  return '保 存';
});

const workOrderStatusTagMap: Record<WorkOrderStatus, 'info' | 'warning' | 'success' | 'danger'> = {
  [WorkOrderStatus.WaitAssign]: 'info',
  [WorkOrderStatus.WaitProcess]: 'warning',
  [WorkOrderStatus.Completed]: 'success',
  [WorkOrderStatus.Abandoned]: 'danger'
};

const cascaderOptions = ref([]);
const cascaderProps = reactive({
  expandTrigger: 'hover',
  emitPath: true,
  value: 'id',
  label: 'label'
});

const getCascaderOptions = async () => {
  const res = await areaTree();
  cascaderOptions.value = res.data || [];
  console.log('获取市区街道', cascaderOptions.value);
};

watch(
  () => props.visible,
  async (val) => {
    if (val) {
      if (props.type === OperationType.Assign) await getUserList(props?.row?.shopId);
      if (props.type === OperationType.Allocation) await getDepList();
      if (val && props.row && props.row.id) {
        form.value = { ...initFormData };
        loading.value = true;
        if (
          (props.row.orderType === WorkOrderType.GAS_ACCOUNT_PRECHECK || props.row.orderType === WorkOrderType.GAS_ACCOUNT_RECHECK) &&
          props.type === OperationType.Dispose
        ) {
          await getAccountList(props.row?.customerId);
          if (!cascaderOptions.value.length) await getCascaderOptions();
        }

        try {
          const res = await getWorkOrderDetail(props.row.id);
          const data = res.data;
          const { id, orderType, completeTime, handlerName, status } = data.workOrder || {};
          const bizKey = WorkOrderTypeMap[orderType];
          const bizData = data[bizKey];
          const areaPathIds = [bizData?.cityCode, bizData?.districtCode, bizData?.streetCode, bizData?.villageCode];
          const areaFullName = [bizData?.cityName, bizData?.districtName, bizData?.streetName, bizData?.villageName]
            .filter((v) => v && v.trim())
            .join('');
          //合同编号,用于查询用气协议和保证单
          const contractNo = data?.depositOrder?.contractNo ?? bizData?.contractNo ?? '';
          const orderStatus = status; //工单状态
          let auditStatus = ''; //审核状态
          //初审
          switch (props.row.orderType) {
            case WorkOrderType.GAS_ACCOUNT_PRECHECK:
              auditStatus = data.precheck.status;
              Object.assign(form.value, {
                ...data.precheck,
                orderStatus,
                auditStatus,
                completeTime,
                handlerName,
                areaPathIds,
                areaFullName,
                contractNo
              });
              console.log('开户初审表单', form.value);
              break;
            //复审
            case WorkOrderType.GAS_ACCOUNT_RECHECK:
              const auditPass = data.recheck.status === 2 ? true : data.recheck.status === 3 ? false : null;
              auditStatus = data.recheck.status;
              Object.assign(form.value, {
                ...data.recheck,
                auditPass,
                orderStatus,
                auditStatus,
                completeTime,
                areaPathIds,
                areaFullName,
                contractNo
              });
              console.log('开户复审表单', form.value);
              break;
            //钢瓶租赁,钢瓶租赁的工单app端直接完成,没有处理和废弃操作,直接展示详情
            case WorkOrderType.BOTTLE_RENTAL:
              const deposit = data.depositOrder ?? {};
              const signFileUrl = deposit.signFileUrl || '';
              const items = [];
              if (Number(deposit.qtyYsp355) > 0) {
                items.push({
                  cylinderSpec: 'YSP35.5',
                  num: deposit.qtyYsp355 ?? 0,
                  sum: deposit.amountYsp355 ?? 0
                });
              }
              if (Number(deposit.qtyYsp118) > 0) {
                items.push({
                  cylinderSpec: 'YSP118',
                  num: deposit.qtyYsp118 ?? 0,
                  sum: deposit.amountYsp118 ?? 0
                });
              }
              Object.assign(form.value, {
                ...data.bottleRental,
                orderStatus,
                signFileUrl,
                handlerName,
                completeTime,
                items,
                areaPathIds,
                areaFullName,
                contractNo
              });
              break;
            //钢瓶回收
            case WorkOrderType.BOTTLE_RECYCLE:
              Object.assign(form.value, { ...data.bottleRecycle, orderStatus, handlerName, completeTime, areaPathIds, areaFullName, contractNo });
              console.log('钢瓶回收表单', form.value);
              break;
            //钢瓶退瓶
            case WorkOrderType.BOTTLE_RETURN:
              const deposit_return = data.depositOrder ?? {};
              const signFileUrl_return = deposit_return.signFileUrl || '';
              let items_return = [];
              // web端手动处理,需要模拟app每个钢瓶扫码入库,这里需要对每个钢瓶填写编号
              if (isDispose.value) {
                if (Number(deposit_return.qtyYsp355) > 0) {
                  for (let i = 0; i < deposit_return.qtyYsp355; i++) {
                    items_return.push({
                      cylinderNo: '', // 后续人工 / 扫码填写
                      cylinderSpec: 'YSP35.5',
                      depositAmount: deposit_return.amountYsp355,
                      ownershipUnit: '0'
                    });
                  }
                }
                if (Number(deposit_return.qtyYsp118) > 0) {
                  for (let i = 0; i < deposit_return.qtyYsp118; i++) {
                    items_return.push({
                      cylinderNo: '', // 后续人工 / 扫码填写
                      cylinderSpec: 'YSP118',
                      depositAmount: deposit_return.amountYsp118,
                      ownershipUnit: '0'
                    });
                  }
                }
              } else {
                items_return = data.bottleReturn.items;
              }
              Object.assign(form.value, {
                ...data.bottleReturn,
                orderStatus,
                handlerName,
                completeTime,
                items: items_return,
                signFileUrl: signFileUrl_return,
                areaPathIds,
                areaFullName,
                contractNo
              });
              console.log('钢瓶退瓶表单', form.value);
              break;
            //退户
            case WorkOrderType.GAS_ACCOUNT_CLOSE:
              Object.assign(form.value, { ...data.gasAccountClose, orderStatus, handlerName, completeTime, areaPathIds, areaFullName });
              break;
            //配件配送
            case WorkOrderType.ACCESSORY_DELIVERY:
              const {
                contact,
                phone,
                identityNumber,
                remark,
                paymentStatus,
                address,
                slaves,
                cityCode,
                cityName,
                districtCode,
                districtName,
                streetCode,
                streetName,
                villageCode,
                villageName,
                longitude,
                latitude
              } = data.accessoryOrder;
              const slavesList = (slaves || []).map((item) => ({
                ...item,
                name: item.spuName,
                cylinderSpec: item.skuName,
                ownershipUnit: '',
                num: item.quantity,
                sum: item.price
              }));
              Object.assign(form.value, {
                ...data.accessoryOrder,
                orderStatus,
                handlerName,
                completeTime,
                householderName: contact || '',
                contactMobile: phone || '',
                idCardNo: identityNumber || '',
                remark: remark || '',
                legalPersonName: '',
                streetName: '',
                addressDetail: address || '',
                companyName: '',
                creditCode: '',
                items: slavesList,
                areaPathIds,
                areaFullName,
                workOrderId: id,
                customerPaid: paymentStatus,
                cityCode,
                cityName,
                districtCode,
                districtName,
                streetCode,
                villageCode,
                villageName,
                longitude,
                latitude,
                locations: `${data.accessoryOrder.address}${data.accessoryOrder.houseNumber ? data.accessoryOrder.houseNumber : ''}`,
                contractNo
              });
              break;
            //分配站点
            case OperationType.Allocation:
              Object.assign(form.value, data.precheck);
              break;
          }
          loading.value = false;
          const workOrder = res.data.workOrder;
          console.log('工单详情', res.data);
          form.value.workOrder = workOrder;
        } catch (e) {
          console.error(e);
        } finally {
          loading.value = false;
        }
      }
    }
  }
);

const getUserList = async (shopId?: string) => {
  const params: workerAreaQuery = {
    shopId,
    status: 0
  };
  if (props.multipleAssign) {
    const shopIds = props.selectionList.map((item: workOrderVO) => item.shopId);
    params.shopId = shopIds[0] ?? '';
  }
  const res = await listWorkerArea(params);
  console.log('指派人员列表-送气工', res.rows);
  userList.value = res.rows || [];
};

const getDepList = async () => {
  const res = await listStoreArea({ status: '0', shopType: '3' });
  deptList.value = res.rows || [];
};

/**
 *
  开户初审/复审:个人居民用途,可以开两个户,初审能修改用途,复审自动通过;
  其他用途,只能开一个户,初审和复审第二步能修改用途;
  如果用户已经有一个已签约的地址，在开第二个户的时候就不可以编辑用途
  如果用户曾经有过账户，已经都退户了，再次开户的时候，视为初次;
 */
const getAccountList = async (customerId: string) => {
  const res = await getAccount({ customerId, status: 1 });
  const list = res.rows || [];
  console.log('当前用户-燃气账户', list);
  if (list.length > 0) {
    gasUsageDisabled.value = true;
  } else {
    gasUsageDisabled.value = false;
  }
};

const cancel = () => {
  emit('update:visible', false);
};

const validateCylinderNo = (items) => {
  const invalidIndex = items.findIndex((item) => !item.cylinderNo || !item.cylinderNo.trim());
  if (invalidIndex !== -1) {
    return { valid: false, index: invalidIndex };
  }
  return { valid: true };
};

const submitForm = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      //指派&批量指派
      if (props.type === OperationType.Assign) {
        props.multipleAssign
          ? await batchAssignWorkOrder({
              workOrderIds: props.selectionList.map((item: workOrderVO) => item.id),
              handlerId: form.value.handlerId
            })
          : await assignWorkOrder({
              workOrderId: props.row.id,
              handlerId: form.value.handlerId
            });
        proxy?.$modal.msgSuccess('指派成功！');
      }

      //处理
      else if (props.type === OperationType.Dispose) {
        const isSuccess = await handleDispose();
        if (!isSuccess) return;
      }

      //分配
      else if (props.type === OperationType.Allocation) {
        await orderAssignShop({
          shopId: form.value.shopId,
          workOrderId: form.value.workOrderId
        });
        proxy?.$modal.msgSuccess('分配成功');
      }

      //废弃
      else if (props.type === OperationType.Abandon) {
        await discardWorkOrder({
          workOrderId: form.value.workOrderId,
          reason: form.value.reason
        });
        proxy?.$modal.msgSuccess('废弃成功！');
      }

      emit('refresh');
      cancel();
    } catch (e) {
      console.error(e);
    }
  });
};

const handleDispose = async () => {
  const orderType = props.row.orderType;
  //初审
  if (orderType === WorkOrderType.GAS_ACCOUNT_PRECHECK) {
    await preCheckComplete({
      ...form.value,
      precheckId: form.value.id
    });
    proxy?.$modal.msgSuccess('初审成功！');
    return true;
  }

  // 复审
  if (orderType === WorkOrderType.GAS_ACCOUNT_RECHECK) {
    if (form.value.status === 1) {
      await recheckComplete({
        recheckId: form.value.id,
        workOrderId: form.value.workOrderId,
        auditPass: form.value.auditPass,
        auditRemark: form.value.auditRemark
      });
      proxy?.$modal.msgSuccess('复审成功！');
    } else {
      await recheckFlowComplete({
        ...form.value,
        recheckId: form.value.id
      });
      proxy?.$modal.msgSuccess('流转成功！');
    }
    return true;
  }

  // 废瓶回收
  /**
   * 废瓶回收流程：
   * 1,调用更新钢瓶的年月日(非必须)
   * 2,调用完成工单
   */
  if (orderType === WorkOrderType.BOTTLE_RECYCLE) {
    const { rows = [] } = await getScrapBottleRecoveryList({
      gasAccountId: form.value.gasAccountId,
      status: 0
    });

    if (!rows.length) {
      proxy?.$modal.msgWarning('未找到预约信息！');
      return false;
    }

    if (!form.value.recycleReceiptFile) {
      proxy?.$modal.msgWarning('请上传回收单据！');
      return false;
    }

    const [reservation] = rows;

    await bottleRecycleItemsUpdate({
      recordId: reservation.id,
      items: form.value.items
    });

    await bottleRecycleItemsComplete({
      recordId: reservation.id,
      workOrderId: reservation.workOrderId,
      customerPaid: true,
      recycleReceiptFile: form.value.recycleReceiptFile
    });

    proxy?.$modal.msgSuccess('保存成功！');
    return true;
  }

  // 钢瓶退瓶
  /**
   * 钢瓶退瓶流程说明（前置条件：必须已存在钢瓶租赁工单）
   * 一、钢瓶租赁流程（背景说明）
   * 1. 调用「生成保证金单和保证金单」接口
   * 2. 调用「完成气瓶租赁」接口
   *    - 后台据此生成钢瓶租赁工单
   *    - 后台不支持手动完成租赁工单,app端直接完成
   *    - 租赁流程必须通过 App 工单流转完成
   *
   * 二、钢瓶退瓶流程
   * 1. 更新每个钢瓶的编号（模拟 App 扫码入库）
   *    - 根据租赁数量逐个更新钢瓶编号
   *    - 例如：租赁 3 个钢瓶，则必须更新 3 个钢瓶编号
   *    - 该步骤用于标识钢瓶已扫码入库
   * 2. 调用「完成钢瓶退瓶」工单接口
   *    - 在所有钢瓶编号更新完成后才允许调用
   *    - 完成钢瓶退瓶工单流转
   */
  if (orderType === WorkOrderType.BOTTLE_RETURN) {
    if (!form.value.items?.length) return;

    const { valid, index } = validateCylinderNo(form.value.items);
    if (!valid) {
      proxy?.$modal.msgWarning(`第 ${index + 1} 行钢瓶编号未填写，无法提交`);
      return false;
    }

    const { rows = [] } = await getBottleReturnRecordList({
      gasAccountId: form.value.gasAccountId,
      status: 0
    });

    if (!rows.length) {
      proxy?.$modal.msgWarning('未找到预约信息！');
      return false;
    }

    if (!form.value.returnReceiptFile) {
      proxy?.$modal.msgWarning('请上传退瓶单据！');
      return false;
    }

    const [reservation] = rows;

    await bottleReturnItemsUpdate({
      recordId: reservation.id,
      items: form.value.items
    });

    await bottleReturnComplete({
      recordId: reservation.id,
      workOrderId: reservation.workOrderId,
      customerPaid: true,
      returnReceiptFile: form.value.returnReceiptFile
    });

    proxy?.$modal.msgSuccess('保存成功！');
    return true;
  }

  // 退户
  /**
   * 退户流程: 前提是用户需要先在小程序上申请退户预约工单
   * 方式1,指派送气工,app走工单完成
   * 方式2,用户上门web端手动完成
   */
  if (orderType === WorkOrderType.GAS_ACCOUNT_CLOSE) {
    const { rows = [] } = await getRetirementReservationList({
      gasAccountId: form.value.gasAccountId,
      status: 0
    });
    if (!rows.length) {
      proxy?.$modal.msgWarning('未找到预约信息！');
      return false;
    }
    if (!form.value.closeReceiptFile) {
      proxy?.$modal.msgWarning('请上传退户单据！');
      return false;
    }
    const [reservation] = rows;
    await bottleCloseComplete({
      recordId: reservation.id,
      workOrderId: reservation.workOrderId,
      closeReceiptFile: form.value.closeReceiptFile,
      customerPaid: true
    });

    proxy?.$modal.msgSuccess('保存成功！');
    return true;
  }

  // 配件配送
  if (orderType === WorkOrderType.ACCESSORY_DELIVERY) {
    await accessoryWorkOrderSave({
      workOrderId: form.value.workOrderId,
      customerPaid: form.value.customerPaid,
      cityCode: form.value.cityCode,
      cityName: form.value.cityName,
      districtCode: form.value.districtCode,
      districtName: form.value.districtName,
      streetCode: form.value.streetCode,
      streetName: form.value.streetName,
      villageCode: form.value.villageCode,
      villageName: form.value.villageName,
      addressDetail: form.value.addressDetail,
      addressLongitude: form.value.longitude,
      addressLatitude: form.value.latitude
    });
    proxy?.$modal.msgSuccess('保存成功！');
    return true;
  }
};
</script>
