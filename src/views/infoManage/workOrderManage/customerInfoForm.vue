<template>
  <div class="view-content">
    <SplitTitle title="客户信息" class="mb-[16px]" />
    <el-row :gutter="30">
      <el-col :span="8">
        <el-form-item label="客户姓名" prop="householderName">
          <el-input v-model="model.householderName" :disabled="isDisabled" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="客户电话" prop="contactMobile">
          <el-input v-model="model.contactMobile" :disabled="isDisabled && recheckDisabled" />
        </el-form-item>
      </el-col>

      <el-col :span="8">
        <el-form-item label="客户身份证号" prop="idCardNo">
          <el-input v-model="model.idCardNo" :disabled="isDisabled" />
        </el-form-item>
      </el-col>
    </el-row>

    <el-row :gutter="30">
      <el-col :span="8">
        <el-form-item label="市区街道" prop="streetName" v-if="isDisabled">
          <el-input v-model="model.areaFullName" :disabled="isDisabled" :title="model.areaFullName" />
        </el-form-item>
        <el-form-item label="市区街道" v-else>
          <el-cascader
            clearable
            popper-class="cascader-popper"
            v-model="model.areaPathIds"
            :props="cascaderProps"
            style="width: 100%"
            :options="cascaderOptions"
            @change="handleCascaderChange"
            filterable
            placeholder=" "
            ref="cascaderRef"
            :disabled="isDisabled && recheckDisabled"
          />
        </el-form-item>
      </el-col>

      <el-col :span="8">
        <el-form-item label="详细地址" prop="addressDetail">
          <el-input v-model="model.addressDetail" :disabled="isDisabled && recheckDisabled" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="门牌号" prop="houseNumber">
          <el-input v-model="model.houseNumber" :disabled="isDisabled && recheckDisabled" />
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 非居民不展示商户相关信息 -->
    <template v-if="model.gasUsage !== 1">
      <el-row :gutter="30">
        <el-col :span="8">
          <el-form-item label="法人姓名" prop="legalPersonName">
            <el-input v-model="model.legalPersonName" :disabled="isDisabled && recheckDisabled" />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="单位" prop="companyName">
            <el-input v-model="model.companyName" :disabled="isDisabled && recheckDisabled" />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="单位代码" prop="creditCode">
            <el-input v-model="model.creditCode" :disabled="isDisabled && recheckDisabled" />
          </el-form-item>
        </el-col>
      </el-row>
    </template>
    <el-row :gutter="30">
      <el-col :span="8">
        <el-form-item label="用途" prop="gasUsageName">
          <el-select v-model.number="model.gasUsage" clearable :disabled="(isDisabled && recheckDisabled) || gasUsageDisabled">
            <el-option v-for="item in gasUsage" :key="item.value" :label="item.label" :value="Number(item.value)" />
          </el-select>
        </el-form-item>
      </el-col>
      <!-- 复审的表单展示 -->
      <template v-if="orderType === WorkOrderType.GAS_ACCOUNT_RECHECK">
        <el-col :span="8">
          <el-form-item label="提交送气工" prop="courierId">
            <el-select v-model="model.courierId" clearable placeholder="请选择" :disabled="isDisabled">
              <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="String(item.userId)" />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="完成时间" prop="completeTime">
            <el-date-picker
              style="width: 100%"
              v-model="model.completeTime"
              type="datetime"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              :disabled="isDisabled"
            />
          </el-form-item>
        </el-col>
      </template>
    </el-row>
  </div>
</template>

<script setup>
import {
  OperationType,
  WorkOrderType,
  workOrderTypeName,
  recheckStatus,
  WorkOrderStatus,
  operationTypeName
} from '@/api/infoManage/workOrderManage/types';
import { areaTree } from '@/api/infoManage/workOrderManage/index';
const props = defineProps({
  modelValue: { type: Object, required: true }, // 直接接收父组件 form
  disabled: { type: Boolean, default: false }, //禁用逻辑
  orderType: { type: String, default: '' }, //工单类型
  operationType: { type: String, default: '' }, //操作类型
  gasUsage: { type: Array, default: () => [] }, //用途列表
  userList: { type: Array, default: () => [] }, //人员列表
  gasUsageDisabled: { type: Boolean, default: false }, //用途禁用
  cascaderOptions: { type: Array, default: () => [] }, //市区街道数据
  cascaderProps: { type: Object, default: () => {} } //市区街道树配置
});

const emits = defineEmits(['update:modelValue']);
const cascaderRef = ref(null);

const recheckDisabled = ref(true);

// 双向绑定使用 computed
const model = computed({
  get: () => props.modelValue,
  set: (val) => emits('update:modelValue', val)
});

/**
 *
 * 表单字段禁用逻辑：
 * 1,处理操作:开户初审工单类型字段全可编辑.
 * 2,处理操作:复审类型工单第一步,则全部禁用(根据是否有审核结果进行判断)
 *       如果是复审工单类型第二步,则禁用：客户姓名,  客户身份证号,客户身份证号,提交送气工,完成时间,审核结果，审核意见，其余则可以进行编辑
 * 3,处理操作:其他工单类型的处理,客户信息是不允许被编辑的,全部禁用
 * 4,详情操作,客户信息是不允许被编辑的,全部禁用
 * 5,钢瓶租赁没有处理操作,直接返回详情
 * */
const isDisabled = computed(() => {
  // console.log('查看modeell', model.value);
  //详情全部禁用
  if (props.operationType === OperationType.Detail) {
    return true;
  } else {
    //开户初审表单字段禁用逻辑
    if (props.orderType === WorkOrderType.GAS_ACCOUNT_PRECHECK) {
      return false;
    }
    //开户复审表单字段禁用逻辑
    //复审第一步
    if (props.orderType === WorkOrderType.GAS_ACCOUNT_RECHECK && model.value.auditStatus === recheckStatus.WaitReview) {
      recheckDisabled.value = true;
      return true;
    }
    //复审第二步
    if (props.orderType === WorkOrderType.GAS_ACCOUNT_RECHECK && model.value.auditStatus === recheckStatus.unReviewPass) {
      recheckDisabled.value = false;
      return true;
    }
    //其他工单类型
    if (props.orderType !== WorkOrderType.GAS_ACCOUNT_RECHECK && props.orderType !== WorkOrderType.GAS_ACCOUNT_PRECHECK) {
      return true;
    }
  }
});

const handleCascaderChange = (val) => {
  console.log('查看val', val);
  if (!val || val.length === 0) {
    model.value.cityCode = '';
    model.value.cityName = '';
    model.value.districtCode = '';
    model.value.districtName = '';
    model.value.streetCode = '';
    model.value.streetName = '';
    model.value.villageCode = '';
    model.value.villageName = '';
    return;
  }
  //  取当前选中的节点
  const nodes = cascaderRef.value?.getCheckedNodes?.();
  if (!nodes || nodes.length === 0) return;
  const pathNodes = nodes[0].pathNodes;
  // 逐级赋值
  model.value.cityCode = pathNodes[0]?.value || '';
  model.value.cityName = pathNodes[0]?.label || '';

  model.value.districtCode = pathNodes[1]?.value || '';
  model.value.districtName = pathNodes[1]?.label || '';

  model.value.streetCode = pathNodes[2]?.value || '';
  model.value.streetName = pathNodes[2]?.label || '';

  model.value.villageCode = pathNodes[3]?.value || '';
  model.value.villageName = pathNodes[3]?.label || '';
  console.log('查看model', model.value);
};
</script>
