<template>
  <div class="cau-crud">
    <div v-show="showSearch" class="cau-search-container">
      <div class="cau-search-content">
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" class="cau-search-form" label-width="auto">
          <!-- 作用域插槽将数据传入到父组件 -->
          <slot name="condition" :params="queryParams"></slot>
          <el-form-item class="cau-search-buttons">
            <el-button type="primary" icon="Search" @click="Query">搜索</el-button>
            <el-button icon="Refresh" @click="onResetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <el-card shadow="never" class="cau-table-card">
      <template #header>
        <el-row :gutter="10" class="cau-toolbar">
          <el-col :span="1.5" v-if="checkPower('insert')">
            <el-button type="primary" plain icon="Plus" @click="onAdd">新增</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="loadData"></right-toolbar>
        </el-row>
      </template>
      <template v-if="tabs && tabs.length">
        <slot name="tabs" :tabs="tabs" :active-tab="activeTab" :on-change="handleTabClick">
          <el-tabs v-model="activeTab" class="cau-tabs" @tab-click="handleTabClick">
            <el-tab-pane v-for="tab in tabs" :key="tab.name" :label="tab.label" :name="tab.name"></el-tab-pane>
          </el-tabs>
        </slot>
      </template>
      <cau-table
        v-bind="$attrs"
        v-loading="loading"
        :data="dataList"
        :columns="columns"
        :dictMap="dictMap"
        :operation-attrs="{ width: oprationWidth, className: 'cau-operation-column' }"
        :showIndex="showIndex"
        :showOperation="showOperation"
        :showSelection="showSelection"
        table-layout="fixed"
        class="cau-table"
      >
        <!-- 插槽转发 -->
        <template v-for="(_, name) in $slots" #[name]="slotData">
          <slot :name="name" v-bind="slotData" />
        </template>

        <template #actions="{ row, $index }">
          <slot name="actions" :row="row" :index="$index">
            <el-button v-if="checkPower('detail')" link type="primary" @click="onDetail(row)">详情</el-button>
            <el-button v-if="checkPower('update')" link type="primary" @click="onUpdate(row)">编辑</el-button>
            <el-button v-if="checkPower('delete')" link type="danger" @click="onDelete(row)">删除</el-button>
          </slot>
        </template>
        <template #empty>
          <span>暂无数据</span>
        </template>
      </cau-table>
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="loadData"
        class="cau-pagination"
      />
    </el-card>

    <template v-if="dialog.visible">
      <cau-dialog
        v-model="dialog.visible"
        :title="dialog.title"
        :mode="dialogOptions.mode"
        :width="dialogOptions.width"
        @open="emit('form-open')"
        @opened="emit('form-opened')"
        @close="emit('form-close')"
        @closed="onClosed"
        @confirm="onSubmit"
      >
        <div class="cau-form-container">
          <cau-form ref="crudFormRef" :modelValue="form" :label-width="formLabelWidth">
            <slot name="form" :form="form" :is-New="!!form[crud.key]" :is-view="dialog.isView"></slot>
          </cau-form>
        </div>

        <template #header-buttons v-if="dialogOptions.mode === 'fullscreen'">
          <el-button type="primary" @click="onSubmit">保 存</el-button>
          <el-button @click="dialog.visible = false">取 消</el-button>
        </template>
      </cau-dialog>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, toRefs, onMounted, getCurrentInstance, computed, nextTick, ComponentInternalInstance } from 'vue';
import { ElMessage, ElMessageBox, FormInstance } from 'element-plus';
import { CRUDInstance } from '@/cau/utils/crud';
import CauTable from '@/cau/packages/Table/index.vue';
import CauDialog from '@/cau/packages/Dialog/src/index.vue';
import CauForm from '@/cau/packages/Form/src/index.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import { selectDictLabel } from '@/utils/ruoyi';

const crudFormRef = ref();

type QueryType = Record<string, any>;
type FormType = Record<string, any>;
type RowType = Record<string, any>;

const props = withDefaults(
  defineProps<{
    crud: CRUDInstance<QueryType, FormType, RowType>;
    columns: any[];
    power?: string[] | (() => string[]);
    showIndex?: boolean;
    showSelection?: boolean;
    tabs?: Array<{ label: string; name: string }>;
    tabField?: string;
    defaultActiveTab?: string;
    dialogOptions?: {
      width?: string | number;
      mode?: 'popup' | 'fullscreen';
    };
    formLabelWidth?: number | string;
    beforeQuery?: (params: QueryType) => void;
    afterQuery?: (res: any) => void;
    beforeSave?: (form: FormType | any) => boolean | void | Promise<boolean | void>;
    afterSave?: (res: any) => void;
    beforeDelete?: (row: RowType | any) => boolean | void | Promise<boolean | void>;
    afterOpenForm?: (ctx: { mode: 'add' | 'edit' | 'detail'; form: any }) => void;
    queryParamsInit?: Partial<QueryType>;
    formInit?: Partial<FormType>;
    detailMode?: 'dialog' | 'emit';
    rowStyle?: (data: { row: RowType; rowIndex: number }) => any;
    rowClassName?: (data: { row: RowType; rowIndex: number }) => string;
    oprationWidth?: string | number;
    showSearch?: boolean;
  }>(),
  {
    formLabelWidth: 'auto',
    dialogOptions: () => ({
      width: '50%',
      mode: 'popup'
    }),
    power: () => ['insert', 'update', 'delete', 'detail', 'export'],
    showIndex: false,
    showSelection: false,
    queryParamsInit: () => ({}) as any,
    formInit: () => ({}) as any,
    detailMode: 'dialog',
    tabField: 'status',
    defaultActiveTab: '',
    oprationWidth: 'auto',
    showSearch: true
  }
);

const emit = defineEmits(['form-open', 'form-opened', 'form-close', 'form-closed', 'detail', 'tabChange', 'onDetailPath', 'update:showSearch']);

const dataList = ref<RowType[]>([]);
const loading = ref(false);
const showSearch = computed({
  get: () => props.showSearch,
  set: (val) => emit('update:showSearch', val)
});
const total = ref(0);
const queryFormRef = ref<FormInstance>();
const activeTab = ref<string>('');
const tabs = computed(() => props.tabs || []);

const state = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    ...props.queryParamsInit
  } as any,
  form: { ...props.formInit } as any,
  dialog: {
    visible: false,
    closed: false,
    title: '',
    isView: false,
    mode: 'add'
  }
});
const { queryParams, form, dialog } = toRefs(state);

const dictKeys = computed(() => props.columns.map((col) => col.bindingDict).filter(Boolean));
const dictMap = computed(() => (proxy as any)?.useDict(...dictKeys.value));

const showOperation = computed(() => {
  return props.columns.some((col) => col.slot === 'actions') || checkPower('update') || checkPower('delete') || checkPower('detail');
});

const checkPower = (action: string) => {
  if (!props.power) return true;
  const permissions = typeof props.power === 'function' ? props.power() : props.power;
  return permissions.includes(action);
};

const loadData = async () => {
  loading.value = true;
  try {
    if (props.tabField) {
      queryParams.value[props.tabField] = activeTab.value;
    }
    const params = { ...queryParams.value };
    if (props.beforeQuery) {
      props.beforeQuery(params);
    }
    const res: any = await props.crud.query(params);
    let rows: RowType[] = [];
    if (Array.isArray(res?.rows)) {
      rows = res.rows;
    } else if (Array.isArray(res?.data)) {
      rows = res.data;
    } else if (Array.isArray(res)) {
      rows = res;
    }
    dataList.value = rows;
    total.value = res?.total ?? rows.length ?? 0;

    if (props.afterQuery) {
      props.afterQuery(res);
    }
  } catch (error) {
    console.error('Fetch data failed:', error);
  } finally {
    loading.value = false;
  }
};

const Query = () => {
  queryParams.value.pageNum = 1;
  loadData();
};

const initActiveTab = () => {
  const tabsData = props.tabs || [];
  if (props.defaultActiveTab) {
    activeTab.value = props.defaultActiveTab;
  } else if (tabsData.length > 0) {
    activeTab.value = tabsData[0].name;
  }
  if (props.tabField) {
    queryParams.value[props.tabField] = activeTab.value;
  }
};

const handleTabClick = (panel: any) => {
  activeTab.value = panel.props.name;
  if (props.tabField) {
    queryParams.value[props.tabField] = activeTab.value;
  }
  emit('tabChange', activeTab.value);
  Query();
};

const onResetQuery = () => {
  Object.keys(queryParams.value).forEach((key) => {
    if (key !== 'pageNum' && key !== 'pageSize') {
      queryParams.value[key] = props.queryParamsInit?.[key] ?? '';
    }
  });
  Query();
};

const onAdd = () => {
  state.form = { ...props.formInit };
  state.dialog.title = '新增';
  state.dialog.isView = false;
  state.dialog.visible = true;
  state.dialog.mode = 'add';
  nextTick(() => {
    props.afterOpenForm?.({ mode: 'add', form: state.form });
  });
};

const onUpdate = async (row: any) => {
  state.dialog.title = '编辑';
  state.dialog.isView = false;
  state.dialog.mode = 'edit';
  if (props.crud.get) {
    loading.value = true;
    try {
      const res = await props.crud.get(row[props.crud.key]);
      state.form = res.data || res;
    } catch (e) {
      console.error('Get detail failed:', e);
      state.form = { ...row };
    } finally {
      loading.value = false;
    }
  } else {
    state.form = { ...row };
  }
  nextTick(() => {
    props.afterOpenForm?.({ mode: 'edit', form: state.form });
  });
  state.dialog.visible = true;
};

const onDelete = async (row: any) => {
  if (props.beforeDelete) {
    const result = await props.beforeDelete(row);
    if (result === false) return;
  }

  ElMessageBox.confirm('确认删除该数据项?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        await props.crud.delete(row);
        ElMessage.success('删除成功');
        loadData();
      } catch (error) {
        console.error('Delete failed:', error);
      }
    })
    .catch(() => {});
};

const onDetail = async (row: any) => {
  //跳转自定义URL详情页
  if (props.detailMode === 'emit') {
    emit('onDetailPath', row);
  } else {
    // 弹窗查看
    state.dialog.title = '详情';
    state.dialog.isView = true;
    state.dialog.mode = 'detail';
    if (props.crud.get) {
      loading.value = true;
      try {
        const res = await props.crud.get(row[props.crud.key]);
        state.form = res.data || res;
      } catch (e) {
        console.error('Get detail failed:', e);
        state.form = { ...row };
      } finally {
        loading.value = false;
      }
      nextTick(() => {
        props.afterOpenForm?.({ mode: 'detail', form: state.form });
      });
    } else {
      state.form = { ...row };
    }
    state.dialog.visible = true;
  }
};

/**
 * 提交表单逻辑
 * 流程：组件校验 -> beforeSave钩子 -> 接口请求 -> UI反馈 -> afterSave钩子
 */
const onSubmit = async () => {
  console.log('crudFormRef.value ', crudFormRef.value, 'state.dialog.isView', state.dialog.isView);
  if (crudFormRef.value && !state.dialog.isView) {
    try {
      const isValid = await crudFormRef.value.validate();
      if (!isValid) return;
    } catch (err) {
      console.warn('Form validation Exception:', err);
      return;
    }
  }
  // 执行提交前的业务钩子 (beforeSave)
  if (props.beforeSave) {
    const result = await props.beforeSave(state.form);
    // 如果钩子明确返回 false，则停止提交
    if (result === false) return;
  }

  loading.value = true;
  try {
    let res;
    // 判断是更新还是新增：根据 form 中是否存在 crud 定义的主键 key
    const isUpdate = !!state.form[props.crud.key];

    if (props.crud.save) {
      res = await props.crud.save(state.form);
    } else if (isUpdate) {
      res = await props.crud.update(state.form);
    } else {
      res = await props.crud.insert(state.form);
    }
    ElMessage.success(isUpdate ? '修改成功' : '新增成功');

    state.dialog.visible = false;

    loadData();
    if (props.afterSave) {
      props.afterSave(res);
    }
  } catch (error) {
    console.error('Save operation failed:', error);
  } finally {
    loading.value = false;
  }
};

const onSetForm = (payload: Partial<FormType>, options?: { replace?: boolean }) => {
  if (options?.replace) {
    Object.keys(state.form).forEach((k) => delete state.form[k]);
    Object.assign(state.form, payload);
  } else {
    Object.assign(state.form, payload);
  }
};

const onClosed = () => {
  dialog.value.closed = true;
  emit('form-closed');
};

onMounted(() => {
  initActiveTab();
  loadData();
});
// 禁止属性自动挂载到根 div 上，确保 $attrs 全数传给 cau-table
defineOptions({
  inheritAttrs: false
});

defineExpose({
  Query,
  loadData,
  onAdd,
  onUpdate,
  onDelete,
  onDetail,
  onSubmit,
  queryParams,
  form,
  activeTab,
  onSetForm
});
</script>

<style scoped lang="scss">
.cau-crud {
  padding: 16px;
  background: #f7f7f7;
  width: 100%;
  height: 100%;
}

.cau-search-container {
  display: flex;
  align-items: center;
  padding: 16px 16px 0;
  background: #fff;
}

:deep(.cau-search-content) {
  width: 100%;
  display: flex;

  :deep(.cau-search-form) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
}

:deep(.el-form.el-form--inline .el-form-item) {
  // margin-bottom: 0 !important;
}

.cau-search-buttons {
  margin-left: 12px;
}

.cau-table-card {
  flex: 1;
  //  border: none;
  :deep(.el-card__body) {
    padding: 16px 0 !important;
  }
}

.cau-toolbar {
  margin-bottom: 8px;
}

.cau-operation-column :deep(.el-button) {
  margin: 0 4px;
}

.cau-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
