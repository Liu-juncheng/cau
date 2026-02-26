<template>
  <div class="custom-tree w-[240px] h-[100%]">
    <el-card shadow="never" class="h-[100%]">
      <el-input v-model="queryName" placeholder="请输入部门名称" prefix-icon="Search" clearable @input="handleFilter" />

      <el-tree
        ref="treeRef"
        class="mt-2"
        node-key="id"
        :data="treeOptions"
        :props="defaultProps"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        highlight-current
        default-expand-all
        @node-click="onNodeClick"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, defineProps, defineEmits } from 'vue';
const props = defineProps({
  treeList: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['node-click']);

const queryName = ref('');
const treeRef = ref<any>(null);

const defaultProps = {
  label: 'label',
  children: 'children'
};

// 树数据
const treeOptions = ref<any[]>([]);

// 初始化加载
const loadTree = async () => {
  if (props.treeList.length) {
    treeOptions.value = props.treeList;
  }
};

onMounted(() => {
  loadTree();
});

// 监听父组件传数据动态更新
watch(
  () => props.treeList,
  (val) => {
    console.log('监听到的数据', val);
    if (val.length) {
      treeOptions.value = val;
    }
  },
  { immediate: true }
);

// 节点过滤
const filterNode = (value: string, data: any) => {
  if (!value) return true;
  return data.label.includes(value);
};

const handleFilter = () => {
  treeRef.value?.filter(queryName.value);
};

// 点击节点暴露出去
const onNodeClick = (data: any) => {
  emit('node-click', data);
};
</script>

<style scoped lang="less"></style>
