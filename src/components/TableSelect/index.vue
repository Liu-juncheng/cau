<template>
  <el-dialog v-model="dialogVisible" :title="title" :width="width" @close="handleClose">
    <div class="table-select-container">
      <!-- 搜索区域 - 插槽 -->
      <el-form :inline="true" class="search-form" label-width="auto">
        <slot name="search"></slot>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格区域 -->
      <el-table ref="tableRef" :data="tableData" style="width: 100%; height: 400px" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column
          v-for="column in columns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
        >
          <template v-if="column.slot" #default="scope">
            <slot :name="column.slot" :row="scope.row"></slot>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="showPagination"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="pageSizes"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
        @size-change="handlePageChange"
        @current-change="handlePageChange"
      />
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm"> 确定 (已选 {{ selectedRows.length }} 项) </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { ElTable } from 'element-plus';

// 列配置接口
export interface TableColumn {
  prop: string;
  label: string;
  width?: string | number;
  minWidth?: string | number;
  slot?: string; // 自定义插槽名称
}

// Props
interface Props {
  modelValue: boolean;
  title?: string;
  width?: string;
  columns: TableColumn[];
  data: any[];
  total?: number;
  showPagination?: boolean;
  pageSizes?: number[];
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '选择数据',
  width: '60%',
  total: 0,
  showPagination: true,
  pageSizes: () => [30, 60, 90, 120]
});

// Emits
const emit = defineEmits(['update:modelValue', 'confirm', 'search', 'reset']);

// 响应式数据
const tableRef = ref<InstanceType<typeof ElTable>>();
const currentPage = ref(1);
const pageSize = ref(30);
const selectedRows = ref<any[]>([]);

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const tableData = computed(() => props.data);
const total = computed(() => props.total || props.data.length);

// 监听弹窗打开，重置分页
watch(dialogVisible, (val) => {
  if (val) {
    currentPage.value = 1;
    pageSize.value = 30;
  }
});

// 方法
const handleSearch = () => {
  currentPage.value = 1;
  emit('search', { page: currentPage.value, pageSize: pageSize.value });
};

const handleReset = () => {
  currentPage.value = 1;
  emit('reset');
  emit('search', { page: currentPage.value, pageSize: pageSize.value });
};

const handlePageChange = () => {
  emit('search', { page: currentPage.value, pageSize: pageSize.value });
};

const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection;
};

const handleClose = () => {
  dialogVisible.value = false;
  selectedRows.value = [];
  tableRef.value?.clearSelection();
  emit('reset');
};

const handleConfirm = () => {
  if (selectedRows.value.length === 0) {
    return;
  }
  emit('confirm', selectedRows.value);
  handleClose();
};
</script>

<style scoped lang="scss">
.table-select-container {
  .search-form {
    margin-bottom: 16px;
  }

  .pagination {
    margin-top: 16px;
    justify-content: flex-end;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
