<template>
  <div class="split-title">
    <div class="title-left">
      <div class="title-line"></div>

      <div class="title-name" :class="{ fontBold }">
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      <div class="title-icon" v-if="showIcon">
        <slot name="icon">
          <el-icon size="20px"><RefreshLeft /></el-icon>
        </slot>
      </div>
    </div>
    <div class="title-right" v-if="showRight">
      <slot name="right">
        {{ rightText }}
      </slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue';

defineProps({
  title: { type: String, default: '' },
  showIcon: { type: Boolean, default: false },
  showRight: { type: Boolean, default: false },
  rightText: { type: String, default: '' },
  fontBold: { type: Boolean, default: true }
});
</script>

<style scoped lang="scss">
.split-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .title-left {
    display: flex;
    align-items: center;
    .title-line {
      width: 4px;
      height: 20px;
      background: #3183e2;
    }

    .title-name {
      padding: 0 12px;
      font-size: 16px;
      color: #303133;

      &.fontBold {
        font-weight: 600;
      }
    }
    .title-icon {
      display: flex;
      align-items: center;
      cursor: pointer;
    }
  }
}
</style>
