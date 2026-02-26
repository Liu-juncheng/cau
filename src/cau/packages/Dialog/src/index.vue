<template>
  <el-dialog
    v-bind="$attrs"
    v-model="visible"
    :fullscreen="isFullscreen"
    :show-close="!isFullscreen"
    :destroy-on-close="true"
    append-to-body
    :class="['cau-dialog', isFullscreen ? 'is-fullscreen' : '']"
  >
    <template #header>
      <div class="cau-dialog__header-container">
        <slot name="title">
          <span class="cau-dialog__title">{{ title }}</span>
        </slot>

        <div v-if="isFullscreen" class="cau-header-buttons">
          <slot name="header-buttons">
            <el-button @click="visible = false">取 消</el-button>
            <el-button type="primary" @click="$emit('confirm')">保 存</el-button>
          </slot>
        </div>
      </div>
    </template>
    <!-- 表单主体 -->
    <div class="cau-dialog__content">
      <slot></slot>
    </div>
    <template #footer v-if="!isFullscreen">
      <slot name="footer">
        <div class="cau-footer-buttons">
          <el-button @click="visible = false">取 消</el-button>
          <el-button type="primary" @click="$emit('confirm')">确 定</el-button>
        </div>
      </slot>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  mode: { type: String, default: 'popup' } // 'popup' | 'fullscreen'
});

const emit = defineEmits(['update:modelValue', 'confirm']);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const isFullscreen = computed(() => props.mode === 'fullscreen');
</script>

<style lang="scss">
.cau-dialog {
  &.is-fullscreen {
    display: flex;
    flex-direction: column;
    background: #f1f3f5;
    .el-dialog__header {
      background: #fff;
    }
    .el-dialog__body {
      flex: 1;
      padding: 0;
      overflow: hidden;
      background: #fff;
      height: 100vh;
      max-height: unset !important;
      overflow-y: hidden;
      .cau-dialog__body {
        overflow-y: hidden;
      }
    }

    .cau-dialog__header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-right: 30px;
    }
  }
}
</style>
