<template>
  <div class="cau-table-container">
    <el-table ref="cauTableRef" v-loading="loading" v-bind="$attrs" :data="data" style="width: 100%; height: 100vh">
      <el-table-column v-if="showSelection" type="selection" width="50" align="center" fixed="left" />
      <el-table-column v-if="showIndex" type="index" label="序号" width="60" align="center" fixed="left" />

      <template v-for="col in processedColumns" :key="col.prop || col.label">
        <render-column :col="col" />
      </template>

      <el-table-column v-if="showOperation" label="操作" align="center" fixed="right" v-bind="operationAttrs">
        <template #default="scope">
          <slot name="actions" v-bind="scope" />
        </template>
      </el-table-column>

      <template #empty>
        <slot name="empty" />
      </template>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, useSlots } from 'vue';
import { ElTableColumn } from 'element-plus';

/**
 * 接口定义
 */
export interface ColumnConfig {
  data?: string;
  title?: string;
  prop?: string;
  label?: string;
  children?: ColumnConfig[];
  fixed?: boolean | 'left' | 'right';
  slot?: string;
  headerSlot?: string;
  bindingDict?: string;
  align?: 'left' | 'center' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  width?: string | number;
  [key: string]: any;
}

interface Props {
  data: any[];
  columns: ColumnConfig[];
  loading?: boolean;
  showIndex?: boolean;
  showSelection?: boolean;
  showOperation?: boolean;
  operationAttrs?: any;
  dictMap?: Record<string, any[]>;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  showIndex: false,
  showSelection: false,
  showOperation: false,
  operationAttrs: () => ({ width: 0 }),
  dictMap: () => ({})
});

const slots = useSlots();

/**
 * 字典翻译
 */
const formatDict = (dictKey: string, value: any) => {
  const dict = props.dictMap[dictKey];
  if (!dict || value === undefined || value === null) return value;
  const target = dict.find((item) => String(item.value) === String(value));
  return target ? target.label : value;
};

/**
 *
 * @description 任何以大写字母开头的变量都被Vue视为组件，自动把它注册为当前 SFC 的局部组件。
 * @description  内部递归渲染组件 el-table-column  (函数式)
 * @param columnProps 当前列配置
 * @returns {VNode}   渲染结果
 */
const RenderColumn = (columnProps: { col: any }) => {
  const { col } = columnProps;
  const { children, ...restProps } = col;

  const columnSlots: any = {};
  // 处理表头插槽 (headerSlot)
  if (restProps.headerSlot && slots[restProps.headerSlot]) {
    columnSlots.header = (scope: any) => slots[restProps.headerSlot]!(scope);
  }

  //  处理内容/子列
  if (children && children.length > 0) {
    // 多级表头：递归调用 RenderColumn
    columnSlots.default = () => children.map((child: any) => h(RenderColumn, { col: child }));
  } else {
    // 叶子节点：处理数据展示
    columnSlots.default = (scope: any) => {
      // 优先：自定义插槽 (slot)
      if (restProps.slot && slots[restProps.slot]) {
        return slots[restProps.slot]!(scope);
      }
      const value = scope.row[restProps.prop];
      // 其次：字典翻译
      if (restProps.bindingDict) {
        return h('span', formatDict(restProps.bindingDict, value));
      }
      // 最后：默认文本渲染
      return h('span', value ?? '');
    };
  }

  return h(ElTableColumn, restProps, columnSlots);
};

/**
 * 数据预处理：映射 title->label, data->prop, 排序固定列
 */
const processedColumns = computed(() => {
  const transform = (cols: ColumnConfig[], parentFixed?: any): any[] => {
    return cols.map((col) => {
      const options = { ...col };
      options.prop = col.data || col.prop;
      options.label = col.title || col.label;
      options.align = col.align || 'center';
      options.headerAlign = col.headerAlign || options.align || 'center';
      // 继承父级的固定状态，除非自己显式声明
      options.fixed = col.fixed !== undefined ? col.fixed : parentFixed;

      if (col.children && col.children.length > 0) {
        options.children = transform(col.children, options.fixed);
      }
      return options;
    });
  };

  const processed = transform(props.columns);

  // 固定列排序逻辑：必须是 [左固定, 普通, 右固定]
  const left: any[] = [];
  const center: any[] = [];
  const right: any[] = [];

  processed.forEach((cl) => {
    if (cl.fixed === true || cl.fixed === 'left') left.push(cl);
    else if (cl.fixed === 'right') right.push(cl);
    else center.push(cl);
  });

  return [...left, ...center, ...right];
});

// 暴露 el-table 实例
const cauTableRef = ref();
defineExpose({ cauTable: () => cauTableRef.value });
</script>
