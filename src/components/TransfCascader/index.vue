<template>
  <div class="krry-main">
    <TransfContainer
      :boxTitle="boxTitle"
      ref="containerRef"
      :boxOperation="boxOperation"
      :boxOperationSelect="operationSelect"
      :selectedData="selectedData"
      :filterable="filterable"
      :filter-placeholder="filterPlaceholder"
      :areaEditData="areaEditData"
      @selected-checked="selectedChecked"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TransfContainer from './models/container.vue';

// 定义 props
const props = defineProps({
  boxTitle: {
    type: Array,
    default: () => ['省份', '城市', '区县', '选中地域']
  },
  boxOperation: {
    type: Array,
    default: () => ['新增国家', '新增省份/州', '新增城市', '移除选择地域']
  },

  operationSelect: {
    type: Array,
    default: () => ['添加选中国家', '添加选中省份/州', '添加选中城市']
  },

  selectedData: {
    type: Array,
    default: () => []
  },
  filterable: {
    type: Boolean,
    default: false
  },
  filterPlaceholder: {
    type: String,
    default: '请输入搜索内容'
  },
  areaEditData: {
    type: Array,
    default: () => []
  }
});

// 定义 emits
const emit = defineEmits(['onChange']);

const containerRef = ref(null);

// 事件：获取已选数据
function selectedChecked(val) {
  console.log('组件首页获取到最终需要的数据val', val);
  emit('onChange', val);
}

// 清空所有搜索内容 - 暴露给父组件
const clearAllSearchContent = () => {
  if (containerRef.value) {
    containerRef.value.clearAllSearchContent();
  }
};

// 暴露方法给父组件
defineExpose({
  clearAllSearchContent
});
</script>

<style lang="scss" scoped>
.krry-main {
  display: flex;
  justify-content: space-around;
  align-items: center;
}
</style>
