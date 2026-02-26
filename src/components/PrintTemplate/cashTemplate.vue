<template>
  <div class="complex-table">
    <div class="chuku">出库单</div>
    <el-table :data="tableData" :span-method="arraySpanMethod" fit :header-cell-style="headerCellStyle" size="small">
      <!-- 第一行表头 -->
      <el-table-column prop="deviceName" label="货物名称" width="auto" align="center" />

      <!-- 满瓶出库（气+瓶）列 -->
      <el-table-column label="满瓶出库（气+瓶）" align="center">
        <el-table-column prop="guige" label="规格" width="auto" align="center" />
        <el-table-column prop="danwei" label="单位" width="auto" align="center" />
        <el-table-column prop="shuliang" label="数量" width="auto" align="center" />
      </el-table-column>

      <!-- 满瓶入库（气+瓶）列 -->
      <el-table-column label="满瓶入库（气+瓶）" align="center">
        <el-table-column prop="guige" label="规格" width="auto" align="center" />
        <el-table-column prop="danwei" label="单位" width="auto" align="center" />
        <el-table-column prop="shuliang" label="数量" width="auto" align="center" />
      </el-table-column>
    </el-table>
    <div class="kongping">空瓶入库</div>
    <div class="kongping">15kg</div>

    <el-table :data="tableData2" fit border size="small" :span-method="arraySpanMethod2" :header-cell-style="headerCellStyle">
      <el-table-column prop="feixiutuo" label="非秀拓瓶" width="auto" align="center" />
      <el-table-column prop="zuojia" label="作价" align="center"> </el-table-column>
      <el-table-column prop="rukushuliang" label="入库数量" align="center"> </el-table-column>
      <el-table-column prop="xiutuo" label="秀拓瓶" align="center"> </el-table-column>
      <el-table-column prop="zuojia2" label="作价" align="center"> </el-table-column>
      <el-table-column prop="rukshuliang2" label="入库数量" align="center"> </el-table-column>
    </el-table>
    <div class="kongping">50kg</div>
    <el-table :data="tableData3" fit size="small" border :span-method="arraySpanMethod3" :header-cell-style="headerCellStyle">
      <el-table-column prop="zuojia3" label="作价" align="center"> </el-table-column>
      <el-table-column prop="rukushuliang3" label="入库数量" align="center"> </el-table-column>
      <el-table-column prop="xiutuo3" label="秀拓瓶" align="center"> </el-table-column>
      <el-table-column prop="zuojia4" label="作价" align="center"> </el-table-column>
      <el-table-column prop="rukshuliang3" label="入库数量" align="center"> </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// 主表格数据
const tableData = ref([
  {
    deviceName: '进口气',
    guige: '15KG',
    danwei: '瓶',
    shuliang: ''
  },
  {
    deviceName: '进口气',
    guige: '15KG',
    danwei: '瓶',
    shuliang: ''
  },
  {
    deviceName: '民用气',
    guige: '15KG',
    danwei: '瓶',
    shuliang: ''
  },
  {
    deviceName: '民用气',
    guige: '15KG',
    danwei: '瓶',
    shuliang: ''
  },
  {
    deviceName: '合计',
    fullOut15kg: '',
    fullOut50kg: '',
    fullIn15kg: '',
    fullIn50kg: ''
  }
]);

// 空瓶入库数据
const tableData2 = ref([
  { feixiutuo: '2025', zuojia: '100', rukushuliang: '' },
  { feixiutuo: '2024', zuojia: '100', rukushuliang: '' },
  { feixiutuo: '2023', zuojia: '100', rukushuliang: '' },
  { feixiutuo: '2022', zuojia: '100', rukushuliang: '' },
  { feixiutuo: '2021', zuojia: '50', rukushuliang: '', zuojia2: '100' },
  { feixiutuo: '2020', zuojia: '50', rukushuliang: '' },
  { feixiutuo: '2019', zuojia: '50', rukushuliang: '' },
  { feixiutuo: '2018', zuojia: '50', rukushuliang: '' },
  { feixiutuo: '回收瓶、2017及以前', zuojia: '30', rukushuliang: '' },
  { feixiutuo: '合计', zuojia: '', rukushuliang: '', xiutuo: '合计' }
]);

// 底部表格数据
const tableData3 = ref([
  { zuojia3: '100', rukushuliang: '', zuojia4: '350' },
  { zuojia3: '合计', rukushuliang: '' }
]);

// 合并单元格方法
const arraySpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex === 0) {
    //合并行从1行开始，或者从第3行开始
    if (rowIndex === 0 || rowIndex === 2) {
      return {
        rowspan: 2, //合并2行
        colspan: 1 //合并1列
      };
      //隐藏被合并的行，否则会错位展示，从第二行开始隐藏，或者从第四个开始隐藏
    } else if (rowIndex === 1 || rowIndex === 3) {
      return {
        rowspan: 0, //隐藏
        colspan: 0
      };
    }
  }
};

// 合并单元格方法
const arraySpanMethod2 = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex === 3) {
    if (rowIndex === 0) {
      return {
        rowspan: 9, // 从第0行开始合并9行 起始单元格合并 9 行”
        colspan: 1 // 从第0列开始合并1列
      };
      //其他 8 个单元格不应该再出现;浏览器仍然渲染它们 → 导致：被合并格还在 → 布局混乱、内容挤压、错位展示
    } else if (rowIndex < 9) {
      return {
        rowspan: 0,
        colspan: 0
      };
    }
  }

  if (columnIndex === 4) {
    if (rowIndex === 0 || rowIndex === 5) {
      return {
        rowspan: 4,
        colspan: 1
      };
    }
  }

  if (columnIndex === 5) {
    if (rowIndex === 0) {
      return {
        rowspan: 9,
        colspan: 1
      };
    }
  }
};

// 合并单元格方法
const arraySpanMethod3 = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex === 2) {
    if (rowIndex === 0) {
      return {
        rowspan: 2,
        colspan: 1
      };
    }
  }
};

// 表头样式
const headerCellStyle = ({ rowIndex, columnIndex }) => {
  return {
    background: '#f5f7fa',
    color: '#606266',
    fontWeight: 'bold',
    textAlign: 'center',
    height: '20px'
  };
};
</script>

<style scoped>
.complex-table {
  margin: 0 auto;
  width: 550px;
}
.chuku {
  height: 40px;
  line-height: 40px;
  text-align: center;
}

.complex-table {
  font-family: Arial, sans-serif;
}

.section-title {
  font-weight: bold;
  font-size: 16px;
  margin-top: 20px;
  margin-bottom: 10px;
}

.section-subtitle {
  font-weight: bold;
  margin-bottom: 5px;
}
.kongping {
  height: 30px;
  line-height: 30px;
  border-bottom: 1px solid #ebeef5;
  border-right: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;

  text-align: center;
}

/* 紧凑模式行高、字体、内边距压缩 */
:deep(.el-table .el-table__row) {
  height: 22px !important; /* 原高度约 48px */
  font-size: 12px;
}

:deep(.el-table .cell) {
  padding: 2px 4px !important; /* 表格内容内边距减少 */
  line-height: 16px !important;
}

/* 表头高度压缩 */
:deep(.el-table th.el-table__cell) {
  height: 24px !important;
  padding: 2px 4px !important;
  font-size: 12px !important;
}

/* 表格更窄的边框 */
:deep(.el-table--border td.el-table__cell),
:deep(.el-table--border th.el-table__cell) {
  border-width: 1px !important;
}

/* 打印场景触发 */
@media print {
  :deep(.el-table .el-table__row) {
    height: 18px !important;
  }
  :deep(.el-table th),
  :deep(.el-table td) {
    font-size: 10px !important;
    padding: 1px 2px !important;
  }
}
</style>
