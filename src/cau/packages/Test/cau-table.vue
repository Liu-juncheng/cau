<template>
  <div class="view-content">
    <cau-table :data="tableData" :columns="tableColumns" :dict-map="dictMap" show-index show-selection show-operation @row-click="handleRowClick">
      <template #statusHeader>
        <span style="color: #409eff; font-weight: bold">状态列的自定义表头</span>
      </template>
      <template #updateTimeSlot="{ row }">
        <span>{{ '自定义数据插槽' + row.updateTime }}</span>
      </template>
    </cau-table>
  </div>
</template>

<script setup name="CommodityCategory" lang="ts">
import { ref } from 'vue';
import CauTable from '@/cau/packages/Table/index.vue';

interface ColumnConfig {
  data?: string; // 映射 prop
  title?: string; // 映射 label
  prop?: string; // 原生 prop
  label?: string; // 原生 label
  children?: ColumnConfig[];
  fixed?: boolean | 'left' | 'right'; // 更加精确的类型提示
  slot?: string;
  headerSlot?: string;
  bindingDict?: string;
  align?: 'left' | 'center' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  width?: string | number;
  [key: string]: any; // 保持兼容性
}

// 模拟字典数据
const dictMap = {
  genderDict: [
    { label: '男', value: 'M' },
    { label: '女', value: 'F' },
    { label: '未知', value: 'U' }
  ],
  levelDict: [
    { label: '高级', value: 'A' },
    { label: '中级', value: 'B' },
    { label: '初级', value: 'C' }
  ]
};

// 1. 列配置：测试普通映射、多级表头、字典、插槽
const tableColumns = ref<ColumnConfig[]>([
  {
    title: '基础信息', // 测试 title -> label 映射
    fixed: 'left',
    children: [
      { data: 'name', title: '姓名', width: 120 }, // 测试 data -> prop 映射
      { data: 'gender', title: '性别', bindingDict: 'genderDict', width: 80 } // 测试字典翻译
    ]
  },
  {
    title: '工作详情 (多级表头测试)',
    align: 'center',
    children: [
      {
        title: '岗位信息',
        children: [
          { data: 'post', title: '职称', bindingDict: 'levelDict' },
          { data: 'salary', title: '薪资' }
        ]
      },
      {
        data: 'status',
        title: '状态',
        headerSlot: 'statusHeader', // 测试自定义表头插槽
        slot: 'statusSlot' // 测试自定义单元格插槽
      }
    ]
  },
  {
    data: 'updateTime',
    title: '更新时间',
    width: 180,
    align: 'center',
    headerAlign: 'center',
    slot: 'updateTimeSlot' // 测试自定义单元格插槽
  }
]);

// 2. 模拟表格数据
const tableData = ref([
  {
    name: '张三',
    gender: 'M',
    post: 'A',
    salary: '25000',
    status: 1,
    updateTime: '2024-05-20 10:00:00'
  },
  {
    name: '李小翠',
    gender: 'F',
    post: 'B',
    salary: '18000',
    status: 0,
    updateTime: '2024-05-21 14:30:00'
  },
  {
    name: '王五',
    gender: 'U',
    post: 'C',
    salary: '12000',
    status: 1,
    updateTime: '2024-05-22 09:15:00'
  }
]);

const handleRowClick = (row: any) => {
  console.log('行数据:', row);
  alert(`你点击了状态列，当前状态值: ${row.name}`);
};
</script>

<style scoped></style>
