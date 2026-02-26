<template>
  <div>
    <!-- 弹窗 -->
    <el-dialog v-model="visible" width="40%" :close-on-click-modal="false">
      <!-- 标题 -->
      <template #header>
        <div class="dialog-header">
          <span style="margin-right: 20px">JSON</span>
          <el-switch v-model="tidMode" active-text="tid模式" inactive-text="默认" @change="onModeChange" />
          <el-switch v-model="beautify" active-text="美化" inactive-text="压缩" @change="onModeChange" style="margin-left: 12px" />
        </div>
      </template>

      <!-- 内容 -->
      <el-scrollbar min-height="60vh" v-loading="spinning">
        <el-input v-model="jsonOut" type="textarea" :autosize="{ minRows: 20, maxRows: 25 }" style="width: 100%" />
      </el-scrollbar>
      <!-- 底部按钮 -->
      <template #footer>
        <el-button type="info" @click="hideModal">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  template: {
    type: Object,
    required: true
  }
});

const visible = ref(false);
const spinning = ref(true);
const jsonOut = ref('');
const tidMode = ref(false);
const beautify = ref(false);

const hideModal = () => {
  visible.value = false;
};

const show = () => {
  visible.value = true;
  spinning.value = true;
  setTimeout(() => {
    const json = tidMode.value ? props.template.getJsonTid() : props.template.getJson();
    const space = beautify.value ? 2 : 0;
    jsonOut.value = JSON.stringify(json, null, space);
    spinning.value = false;
  }, 500);
};

const onModeChange = () => {
  show();
};

// 导出函数给外部父组件调用
defineExpose({ show });
</script>

<style scoped>
.dialog-header {
  display: flex;
  align-items: center;
}
</style>
