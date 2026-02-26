<template>
  <el-form ref="elFormRef" :model="modelValue" v-bind="$attrs" class="cau-form" :label-width="labelWidth">
    <slot></slot>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FormInstance } from 'element-plus';

const props = defineProps({
  modelValue: { type: Object, required: true },
  labelWidth: { type: [String, Number], default: '' }
});

const elFormRef = ref<FormInstance>();

// 暴露校验方法给 cau-crud 使用
const validate = async () => {
  if (!elFormRef.value) return false;
  return await elFormRef.value.validate((valid, fields) => {
    if (!valid) {
      console.warn('Form validation failed:', fields);
    }
  });
};

// 暴露重置方法
const resetFields = () => {
  elFormRef.value?.resetFields();
};

defineExpose({
  validate,
  resetFields
});
</script>
