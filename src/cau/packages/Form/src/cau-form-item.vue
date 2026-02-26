<template>
  <el-form-item v-bind="$attrs" :label="label" :prop="field" :rules="computedRules" class="cau-form-item">
    <slot></slot>
  </el-form-item>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, default: '' },
  field: { type: String, default: '' }, // 对应 el-form-item 的 prop
  required: { type: Boolean, default: false },
  rules: { type: Array, default: () => [] }
});

// 合并快捷必填校验和自定义 rules
const computedRules = computed(() => {
  const allRules: any[] = [...props.rules];
  if (props.required) {
    allRules.unshift({
      required: true,
      message: `${props.label}不能为空`,
      trigger: 'blur'
    });
  }
  return allRules;
});
</script>
