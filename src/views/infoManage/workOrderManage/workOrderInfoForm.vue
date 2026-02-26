<template>
  <div>
    <SplitTitle title="工单信息" class="mb-[16px]" />
    <!--非废弃工单 -->
    <template v-if="model?.orderStatus !== WorkOrderStatus.Abandoned">
      <!-- 初审和复审展示 -->
      <template v-if="orderType === WorkOrderType.GAS_ACCOUNT_PRECHECK || orderType === WorkOrderType.GAS_ACCOUNT_RECHECK">
        <el-row :gutter="30">
          <el-col :span="8">
            <el-form-item label="切断阀照片" prop="cutOffValvePhoto">
              <imageUpload v-if="!isDisabled" :disabled="isDisabled" :isShowTip="false" v-model="model.cutOffValvePhoto" saveType="url" :limit="1" />
              <imagePreview v-else :src="model.cutOffValvePhoto" :width="100" :height="100" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="熄火保护装置照片" prop="flameProtectionPhoto">
              <imageUpload
                v-if="!isDisabled"
                :disabled="isDisabled"
                :isShowTip="false"
                v-model="model.flameProtectionPhoto"
                saveType="url"
                :limit="1"
              />
              <imagePreview v-else :src="model.flameProtectionPhoto" :width="100" :height="100" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="用气协议">
              <el-button type="primary" link @click="previewContract">查看</el-button>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 复审展示 -->
        <template v-if="orderType === WorkOrderType.GAS_ACCOUNT_PRECHECK">
          <el-row :gutter="30">
            <el-col :span="8">
              <el-form-item label="楼层">
                <el-input v-model="model.floor" disabled />
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </template>

      <!-- 复审展示 -->
      <template v-if="orderType === WorkOrderType.GAS_ACCOUNT_RECHECK">
        <el-row :gutter="30">
          <el-col :span="8">
            <el-form-item label="审核结果" prop="auditPass">
              <el-radio-group v-model="model.auditPass" :disabled="isDisabled || model.status === recheckStatus.unReviewPass">
                <el-radio :value="true">通过</el-radio>
                <el-radio :value="false">不通过</el-radio>
              </el-radio-group>
            </el-form-item>
            <span class="text-[12px] text-[#999]" v-if="!model.auditPass">审核不通过将流转工单至送气工</span>
          </el-col>

          <el-col :span="16">
            <el-form-item label="审核意见" prop="auditRemark">
              <el-input v-model="model.auditRemark" type="textarea" :disabled="isDisabled || model.status === recheckStatus.unReviewPass" />
            </el-form-item>
          </el-col>
        </el-row>
      </template>

      <!-- 如果是复审未审核通过，需要展示安检员 -->
      <template v-if="model.status === recheckStatus.unReviewPass">
        <el-row :gutter="30">
          <el-col :span="16">
            <el-form-item label="安检员" prop="inspectorId">
              <el-select v-model="model.inspectorId" clearable disabled>
                <el-option v-for="item in userList" :key="item.userId" :label="item.nickName" :value="String(item.userId)" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </template>

      <!-- 钢瓶租赁,废瓶回收,钢瓶退瓶,配件配送,退户处理/详情展示 -->
      <template
        v-if="
          orderType === WorkOrderType.BOTTLE_RENTAL ||
          orderType === WorkOrderType.BOTTLE_RECYCLE ||
          orderType === WorkOrderType.BOTTLE_RETURN ||
          orderType === WorkOrderType.ACCESSORY_DELIVERY ||
          orderType === WorkOrderType.GAS_ACCOUNT_CLOSE
        "
      >
        <el-row :gutter="30" v-if="isDisabled">
          <el-col :span="8">
            <el-form-item label="处理人" prop="handlerName">
              <el-input v-model="model.handlerName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="完成时间" prop="completeTime">
              <el-input v-model="model.completeTime" disabled />
            </el-form-item>
          </el-col>

          <!--  详情-->
          <!--  钢瓶租赁-->
          <el-col :span="8" v-if="orderType === WorkOrderType.BOTTLE_RENTAL">
            <el-form-item label="保证金单" prop="customerSignFile">
              <el-button type="primary" link @click="previewContract">查看</el-button>
            </el-form-item>
          </el-col>

          <!-- 钢瓶退瓶  -->
          <el-col :span="8" v-if="orderType === WorkOrderType.BOTTLE_RETURN">
            <el-form-item label="签字单据" prop="returnReceiptFile">
              <fileUpload v-if="model.returnReceiptFile" v-model="model.returnReceiptFile" :isShowTip="false" :disabled="isDisabled" />
              <span v-else>暂无</span>
            </el-form-item>
          </el-col>

          <!--  钢瓶回收-->
          <el-col :span="8" v-if="orderType === WorkOrderType.BOTTLE_RECYCLE">
            <el-form-item label="回收金额单" prop="recycleReceiptFile">
              <fileUpload v-if="model.recycleReceiptFile" v-model="model.recycleReceiptFile" :isShowTip="false" :disabled="isDisabled" />
              <span v-else>暂无</span>
            </el-form-item>
          </el-col>

          <!--  退户-->
          <el-col :span="8" v-if="orderType === WorkOrderType.GAS_ACCOUNT_CLOSE">
            <el-form-item label="退还保证金" prop="closeReceiptFile">
              <fileUpload v-if="model.closeReceiptFile" v-model="model.closeReceiptFile" :isShowTip="false" :disabled="isDisabled" />
              <span v-else>暂无</span>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 处理 -->
        <!-- 钢瓶租赁 -->
        <template v-if="orderType === WorkOrderType.BOTTLE_RENTAL">
          <el-row :gutter="30">
            <el-col>
              <el-form-item label="租赁清单" prop="">
                <el-table border :data="model.items || []">
                  <el-table-column type="index" label="序号" width="60" align="center" />
                  <el-table-column label="型号" align="center" prop="cylinderSpec" />
                  <el-table-column label="数量" align="center" prop="num" />
                  <el-table-column label="金额" align="center" prop="sum" />
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 废瓶回收 -->
        <template v-if="orderType === WorkOrderType.BOTTLE_RECYCLE">
          <el-row :gutter="30">
            <el-col>
              <el-form-item label="回收清单">
                <el-table border :data="model.items">
                  <el-table-column type="index" label="编号" width="60" align="center" />
                  <el-table-column label="出厂年月" align="center" prop="manufactureMonth">
                    <template #default="scope">
                      <el-date-picker
                        v-model="scope.row.manufactureMonth"
                        type="month"
                        placeholder="选择年月"
                        format="YYYY-MM"
                        value-format="YYYY-MM"
                        :disabled="isDisabled"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="产权单位" align="center" prop="ownershipUnit">
                    <template #default="scope">
                      <span>{{ scope.row.ownershipUnit === '1' ? '非秀拓' : '' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="回收金额" align="center" prop="recyclePrice" />

                  <!-- 操作列 -->
                  <el-table-column label="操作" align="center" v-if="operationType === OperationType.Dispose">
                    <template #default="scope">
                      <el-button type="danger" :disabled="isDisabled" @click="deleteBottleItem(scope.$index)">删除</el-button>
                    </template>
                  </el-table-column>
                </el-table>

                <el-button type="primary" icon="Plus" class="flex-1 mt-[16px]" @click="addBottleItem" v-if="!isDisabled">新增废瓶</el-button>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30" v-if="!isDisabled">
            <el-col>
              <el-form-item label="回收单据" prop="recycleReceiptFile">
                <fileUpload
                  v-model="model.recycleReceiptFile"
                  :fileType="['jpg', 'jpeg', 'png', 'pdf']"
                  :limit="1"
                  :isShowTip="false"
                  :disabled="isDisabled"
                  saveType="url"
                />
              </el-form-item>
              <div class="text-[#909399]" v-if="!isDisabled">请上传用户签字后的凭证照片</div>
            </el-col>
          </el-row>
        </template>

        <!-- 钢瓶退瓶 -->
        <template v-if="orderType === WorkOrderType.BOTTLE_RETURN">
          <el-row :gutter="30">
            <el-col>
              <el-form-item label="退瓶清单">
                <el-table border :data="model.items || []" show-summary :summary-method="getBottleReturnSummary">
                  <el-table-column type="index" label="序号" width="60" align="center" />
                  <el-table-column label="钢瓶编号" align="center">
                    <template #default="{ row }">
                      <span v-if="isDisabled">{{ row.cylinderNo }}</span>
                      <el-input v-else v-model="row.cylinderNo" placeholder="请输入" :disabled="isDisabled" />
                    </template>
                  </el-table-column>
                  <el-table-column label="型号" align="center" prop="cylinderSpec" />
                  <el-table-column label="金额" align="center" prop="depositAmount" />
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30" v-if="!isDisabled">
            <el-col>
              <el-form-item label="签字单据" prop="returnReceiptFile">
                <fileUpload
                  v-model="model.returnReceiptFile"
                  :fileType="['jpg', 'jpeg', 'png', 'pdf']"
                  :limit="1"
                  :isShowTip="false"
                  :disabled="isDisabled"
                  saveType="url"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 退户 -->
        <template v-if="orderType === WorkOrderType.GAS_ACCOUNT_CLOSE">
          <el-row :gutter="30">
            <el-col>
              <el-form-item label="回收清单">
                <el-table border :data="model.items">
                  <el-table-column type="index" label="编号" width="60" align="center" />
                  <el-table-column label="钢瓶编号" align="center" prop="cylinderNo" />
                  <el-table-column label="钢印号" align="center" prop="stampNo" />
                  <el-table-column label="型号规格" align="center" prop="cylinderSpec" />
                </el-table>
                <p class="text-[#909399]" v-if="!isDisabled">请确认上方钢瓶皆已回收</p>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30" v-if="!isDisabled">
            <el-col>
              <el-form-item label="退还保证金" prop="closeReceiptFile">
                <fileUpload
                  v-model="model.closeReceiptFile"
                  :fileType="['jpg', 'jpeg', 'png', 'pdf']"
                  :limit="1"
                  :isShowTip="false"
                  :disabled="isDisabled"
                  saveType="url"
                />
              </el-form-item>
              <span class="text-[#909399]">请上传用户签字后的凭证照片</span>
            </el-col>
          </el-row>
        </template>

        <!-- 配件配送 -->
        <template v-if="orderType === WorkOrderType.ACCESSORY_DELIVERY">
          <el-row :gutter="30">
            <el-col>
              <el-form-item label="配件订单" prop="floor">
                <el-table border :data="model.items || []" show-summary :summary-method="getAccessorySummary">
                  <el-table-column type="index" label="序号" width="60" align="center" />
                  <el-table-column label="产品名称" align="center" prop="name" />
                  <el-table-column label="规格型号" align="center" prop="cylinderSpec" />
                  <el-table-column label="计量单位" align="center" prop="skuUnit" />
                  <el-table-column label="数量" align="center" prop="num" />
                  <el-table-column label="金额" align="center" prop="sum" />
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30">
            <el-col>
              <el-form-item label="定位地址" prop="depositOrderId">
                <el-input v-model="model.locations" disabled> </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </template>
    </template>

    <!-- 废弃工单：废弃原因 -->
    <template v-else>
      <el-row :gutter="30">
        <el-col :span="24">
          <el-form-item label="废弃原因">
            <el-input v-model="model.workOrder.remark" disabled type="textarea" />
          </el-form-item>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { updateGasAccountAddress, queryContracts } from '@/api/infoManage/workOrderManage/index';
import {
  OperationType,
  WorkOrderType,
  workOrderTypeName,
  recheckStatus,
  WorkOrderStatus,
  operationTypeName
} from '@/api/infoManage/workOrderManage/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const props = defineProps({
  modelValue: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
  orderType: { type: String, default: '' }, //工单类型
  operationType: { type: String, default: '' }, //操作类型
  userList: { type: Array, default: () => [] },
  recheckStatus: { type: Object, required: true }
});

const emits = defineEmits(['update:modelValue']);
// 禁用统一控制
const isDisabled = computed(() => props.operationType === OperationType.Detail);
const loading = ref(false);

// 双向绑定
const model = computed({
  get: () => props.modelValue,
  set: (val) => emits('update:modelValue', val)
});

//废瓶回收表单项新增
const addBottleItem = () => {
  model.value.items.push({
    cylinderNo: '',
    cylinderSpec: 'YSP35.5', //默认规格
    manufactureMonth: '',
    ownershipUnit: '1', //默认非秀拓
    recyclePrice: '',
    remark: null
  });
};

const deleteBottleItem = (index: number) => model.value.items.splice(index, 1);

//钢瓶退瓶列表求和
const getBottleReturnSummary = ({ columns, data }) => {
  const sums = [];
  columns.forEach((column, index) => {
    // 第一列（编号）
    if (index === 0) {
      sums[index] = '合计';
      return;
    }
    // 钢瓶编号列（数量）
    if (column.label === '钢瓶编号') {
      sums[index] = `${data.length} 个`;
      return;
    }
    // 金额列（累计求和）
    if (column.property === 'depositAmount') {
      const total = data.reduce((sum, row) => {
        const value = Number(row.depositAmount);
        return sum + (isNaN(value) ? 0 : value);
      }, 0);

      sums[index] = `${total.toFixed(2)} 元`;
      return;
    }
    // 其他列不显示合计
    sums[index] = '';
  });

  return sums;
};

//配件列表求和
const getAccessorySummary = ({ columns, data }) => {
  const sums = [];
  columns.forEach((column, index) => {
    // 第一列：编号
    if (index === 0) {
      sums[index] = '合计';
      return;
    }
    // 产品名称：统计行数
    if (column.property === 'name') {
      sums[index] = `${data.length} 个`;
      return;
    }
    // 数量：累计求和
    if (column.property === 'num') {
      const total = data.reduce((sum, row) => {
        return sum + (Number(row.num) || 0);
      }, 0);

      sums[index] = `${total} 个`;
      return;
    }

    // 金额：累计求和
    if (column.property === 'sum') {
      const total = data.reduce((sum, row) => {
        return sum + (Number(row.sum) || 0);
      }, 0);

      sums[index] = `${total.toFixed(2)} 元`;
      return;
    }
    // 其他列不显示
    sums[index] = '';
  });
  return sums;
};

const previewContract = async () => {
  console.log('合同编号--', model.value.contractNo);
  if (!model.value.contractNo) {
    proxy?.$modal.msgWarning('暂无合同信息');
    return;
  }
  const res = await queryContracts(model.value.contractNo || '');
  console.log('合同详情返回-', res.data);
  const previewUrl = res.data.data?.previewUrl ?? '';
  window.open(previewUrl, '_blank');
};
</script>
