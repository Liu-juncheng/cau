<template>
  <!-- 打印预览弹窗 -->
  <div>
    <el-dialog v-model="visible" :width="`${width}mm`" :close-on-click-modal="false" class="print-preview-dialog">
      <!-- 标题区域 -->
      <template #header>
        <div class="flex items-center space-x-3">
          <span>打印预览</span>
          <el-button type="primary" :loading="waitShowPrinter" icon="Printer" @click.stop="print"> 打印 </el-button>
          <el-button type="primary" icon="Document" @click.stop="toPdf"> PDF </el-button>
        </div>
      </template>

      <!-- 主体内容 -->
      <el-scrollbar height="60vh" v-loading="spinning">
        <div id="preview_content_design" ref="previewDesign" style="min-height: 100px"></div>
      </el-scrollbar>
      <!-- 底部按钮 -->
      <template #footer>
        <el-button @click="hideModal">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { ElMessage } from 'element-plus';

const visible = ref(false);
const spinning = ref(true);
const waitShowPrinter = ref(false);
const width = ref(70);
const hiprintTemplate = ref(null);
const printData = ref({});
const previewDesign = ref(null);

//  隐藏弹窗
const hideModal = () => {
  visible.value = false;
};

//  显示打印预览
const show = (template, data, w = 210) => {
  visible.value = true;
  spinning.value = true;
  console.log('data-打印预览的数据----', data);
  width.value = template?.editingPanel ? template?.editingPanel.width : w;
  hiprintTemplate.value = template;
  printData.value = data;

  nextTick(() => {
    setTimeout(() => {
      // 渲染打印模板
      const html = hiprintTemplate.value.getHtml(printData);
      previewDesign.value.innerHTML = html[0].outerHTML;
      spinning.value = false;
    }, 500);
  });
};

// 打印
const print = () => {
  if (!hiprintTemplate.value) return;
  console.log('打印数据---查看实例-', hiprintTemplate.value);
  waitShowPrinter.value = true;
  hiprintTemplate.value.print(
    printData.value,
    {},
    {
      callback: () => {
        waitShowPrinter.value = false;
      }
    }
  );
};

//  导出 PDF
const toPdf = () => {
  if (!hiprintTemplate.value) {
    ElMessage.error('模板未加载');
    return;
  }
  hiprintTemplate.value.toPdf({}, '打印预览');
};

// 导出函数给外部父组件调用
defineExpose({ show });
</script>

<style scoped>
:deep(.el-overlay .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding: 0 !important;
  border: 1px solid;
}
</style>
