<template>
  <el-row :gutter="30" class="pb-[16px] flex items-center justify-between">
    <!-- 左侧内容插槽或默认内容 -->
    <el-col :span="16">
      <slot name="left">
        <span class="font-medium">
          {{ displayOrderName }}
        </span>
      </slot>
    </el-col>

    <!-- 右侧内容插槽或默认内容 -->
    <el-col :span="8" class="text-right">
      <slot name="right">
        <span class="text-gray-600">
          {{ rightStatus }}
        </span>
      </slot>
    </el-col>
  </el-row>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  row: { type: Object, default: () => ({}) },
  workOrderTypeName: { type: Object, default: () => ({}) },
  orderStatusDict: { type: Array, default: () => [] },
  selectDictLabel: { type: Function, default: () => {} }
});

/** 左侧显示：工单类型 + 工单号 */
const displayOrderName = computed(() => {
  if (!props.row || !props.workOrderTypeName || props.row.orderType == null) return '';
  return `${props.workOrderTypeName[props.row.orderType]}: ${props.row.orderNo}`;
});

/** 右侧显示：工单状态 */
const rightStatus = computed(() => {
  if (!props.selectDictLabel || !props.orderStatusDict || !props.row || props.row.status == null) return '';
  return props.selectDictLabel(props.orderStatusDict, props.row.status);
});
</script>

<style scoped>
.text-gray-600 {
  color: #6b7280;
}
</style>
