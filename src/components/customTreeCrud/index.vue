<template>
  <div class="custom-tree w-[260px] h-[100%]">
    <el-card shadow="never" class="h-[100%]" v-loading="treeLoading">
      <div class="tree-toolbar">
        <el-input v-model="queryName" placeholder="请输入分类名称" prefix-icon="Search" clearable @input="handleFilter" />
      </div>

      <el-tree
        ref="treeRef"
        class="mt-3 custom-tree__body"
        node-key="id"
        :data="treeOptions"
        :props="defaultProps"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        highlight-current
        default-expand-all
        @node-click="onNodeClick"
      >
        <template #default="{ data }">
          <div class="tree-node">
            <el-tooltip :content="data.name" placement="top" :disabled="!isTextOverflow(data.name)">
              <span class="tree-node__label">{{ data.name }}</span>
            </el-tooltip>
            <div class="tree-node__actions" v-if="isCrud && !isTopLevelCategory(data)">
              <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, data)" @click.stop>
                <el-icon class="tree-node__more">
                  <MoreFilled />
                </el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit" icon="Plus">编辑类别</el-dropdown-item>
                    <el-dropdown-item command="delete" icon="Delete">删除类别</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </template>
        <template #empty>
          <el-empty description="暂无分类数据" />
        </template>
      </el-tree>
      <el-button v-if="isCrud" class="w-full mt-2" type="primary" plain icon="Plus" @click="openAddDialog()"> 新增分类 </el-button>
    </el-card>

    <el-dialog v-model="categoryDialog.visible" :title="categoryDialog.title" width="420px" @closed="resetCategoryForm">
      <el-form ref="categoryFormRef" :model="categoryForm" :rules="categoryRules" label-width="90px">
        <el-form-item label="上级分类" prop="type">
          <el-select v-model="categoryForm.type" placeholder="请选择分类类型">
            <el-option v-for="item in CATEGORY_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" maxlength="30" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="categoryDialog.visible = false">取 消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="submitCategory"> 保 存 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive, computed, nextTick, getCurrentInstance } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { MoreFilled } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { getCategory, addCategory, updateCategory, deleteCategory, categoryTree } from '@/api/erp/commodityCategroy/index';
import { CommodityCategoryQuery, CommodityCategoryVO, CommodityCategoryForm } from '@/api/erp/commodityCategroy/types';
import { da } from 'element-plus/es/locale/index.mjs';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { category_type_options, activity_form, activity_type } = toRefs(proxy?.useDict('category_type_options'));

interface TreeNodeItem extends Omit<Partial<CommodityCategoryVO>, 'children'> {
  id: string | number;
  name?: string;
  isTypeNode?: boolean;
  isAllNode?: boolean;
  categories?: TreeNodeItem[];
}

const CATEGORY_TYPE_OPTIONS = [
  { label: '燃气瓶', value: 1 },
  { label: '配件', value: 2 },
  { label: '服务', value: 3 },
  { label: '空钢瓶', value: 4 }
] as const;

const TOP_LEVEL_IDS = [0, 1, 2, 3]; // 0: 全部, 1: 燃气瓶, 2: 配件, 3: 服务,4:空钢瓶

const props = defineProps({
  treeList: {
    type: Array,
    default: () => []
  },
  isCrud: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['node-click']);

const queryName = ref('');
const treeRef = ref<any>(null);
const treeLoading = ref(false);
const submitLoading = ref(false);

const defaultProps = {
  label: 'name',
  children: 'categories'
};

const treeOptions = ref<TreeNodeItem[]>([]);

const categoryFormRef = ref<FormInstance>();
const currentParentNode = ref<TreeNodeItem | null>(null);
const currentEditNode = ref<TreeNodeItem | null>(null);
const categoryForm = reactive<CommodityCategoryForm>({
  name: '',
  type: CATEGORY_TYPE_OPTIONS[0].value,
  parentId: 0 as string | number,
  remark: ''
});
const categoryDialog = reactive({
  visible: false,
  title: '新增分类',
  isEdit: false
});

const categoryRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择分类类型', trigger: 'change' }]
};

const loadTree = async () => {
  treeLoading.value = true;
  try {
    const res = await categoryTree();
    const rows = (res?.data ?? []) as CommodityCategoryVO[];
    // 将原有数据作为"全部"的子节点，并标记顶级分类
    const processedRows = rows.map((item) => ({
      ...item,
      isTypeNode: true
    }));

    const allCategory: TreeNodeItem = {
      id: 0,
      name: '全部',
      isAllNode: true,
      isTypeNode: true,
      categories: processedRows as resss[]
    };
    treeOptions.value = [allCategory];
    // console.log('树节点数据', treeOptions.value);
  } catch (error) {
    console.error('获取分类树失败', error);
  } finally {
    treeLoading.value = false;
  }
};

watch(
  () => props.treeList,
  (val) => {
    if (val && val.length) {
      // setTreeOptions(val as CommodityCategoryVO[]);
    } else {
      loadTree();
    }
  },
  { immediate: true, deep: true }
);

const isTopLevelCategory = (data: TreeNodeItem): boolean => {
  return TOP_LEVEL_IDS.includes(data.id as number) || data.isTypeNode || data.isAllNode;
};

const isTextOverflow = (text: string): boolean => {
  return text && text.length > 15;
};

const filterNode = (value: string, data: TreeNodeItem) => {
  if (!value) return true;
  return data.name?.includes(value);
};

const handleFilter = () => {
  treeRef.value?.filter(queryName.value);
};

const onNodeClick = (data: TreeNodeItem) => {
  queryName.value = data.name;
  emit('node-click', data);
};

const handleCommand = (command: string, data: TreeNodeItem) => {
  if (command === 'add') {
    openAddDialog(data);
  } else if (command === 'edit') {
    openEditDialog(data);
  } else if (command === 'delete') {
    handleDeleteCategory(data);
  }
};

const resetCategoryForm = () => {
  categoryForm.name = '';
  categoryForm.remark = '';
  categoryForm.type = CATEGORY_TYPE_OPTIONS[0].value;
  categoryForm.parentId = 0;
  currentParentNode.value = null;
  currentEditNode.value = null;
  categoryDialog.isEdit = false;
  nextTick(() => {
    categoryFormRef.value?.clearValidate();
  });
};

const openAddDialog = (target?: TreeNodeItem) => {
  resetCategoryForm();
  categoryDialog.isEdit = false;
  if (target) {
    currentParentNode.value = target;
    categoryForm.type = target.isTypeNode ? (target.type ?? CATEGORY_TYPE_OPTIONS[0].value) : (target.type as number);
    categoryForm.parentId = target.isTypeNode ? 0 : (target.id as string | number);
  }
  categoryDialog.title = target && !target.isTypeNode ? '新增子分类' : '新增分类';
  categoryDialog.visible = true;
};

const openEditDialog = (data: TreeNodeItem) => {
  resetCategoryForm();
  categoryDialog.isEdit = true;
  categoryDialog.title = '编辑分类';
  currentEditNode.value = data;

  categoryForm.name = data.name || '';
  categoryForm.type = data.type as number;
  categoryForm.parentId = data.parentId as string | number;
  categoryForm.remark = data.remark || '';

  categoryDialog.visible = true;
};

const submitCategory = async () => {
  if (!categoryFormRef.value) return;
  await categoryFormRef.value.validate();
  submitLoading.value = true;
  try {
    if (categoryDialog.isEdit && currentEditNode.value) {
      // 编辑模式
      await updateCategory({
        id: currentEditNode.value.id,
        name: categoryForm.name,
        createBy: currentEditNode.value.createBy
      } as CommodityCategoryForm);
      ElMessage.success('编辑分类成功');
    } else {
      // 新增模式
      await addCategory({
        name: categoryForm.name,
        remark: categoryForm.remark,
        type: categoryForm.type,
        parentId: categoryForm.parentId
      } as CommodityCategoryForm);
      ElMessage.success('新增分类成功');
    }
    categoryDialog.visible = false;
    await loadTree();
  } finally {
    submitLoading.value = false;
  }
};

const handleDeleteCategory = async (data: TreeNodeItem) => {
  if (isTopLevelCategory(data)) return;

  try {
    await ElMessageBox.confirm(`确定删除【${data.name}】吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await deleteCategory(data.id as string | number);
    ElMessage.success('删除成功');
    await loadTree();
  } catch (error) {}
};
</script>

<style scoped lang="scss">
.tree-toolbar {
  display: flex;
  flex-direction: column;
}

.tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 8px;

  &__label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  &__more {
    cursor: pointer;
    &:hover {
      color: var(--el-color-primary);
    }
  }
  &:hover .tree-node__actions {
    opacity: 1;
  }
}

:deep(.el-card) {
  .el-card__body {
    height: 100%;
  }
  .custom-tree__body {
    height: calc(100% - 80px);
    overflow-y: auto;
  }
}
</style>
