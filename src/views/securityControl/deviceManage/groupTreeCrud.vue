<template>
  <div class="custom-tree w-[260px] h-[100%]">
    <el-card shadow="never" class="h-[100%]" v-loading="treeLoading">
      <div class="tree-toolbar">
        <el-input v-model="queryName" placeholder="请输入分组名称" prefix-icon="Search" clearable @input="handleFilter" />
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
            <div class="pr-[16px]">{{ data.deviceNum }}</div>
            <div class="tree-node__actions" v-if="isCrud && !data.isRoot">
              <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, data)" @click.stop>
                <el-icon class="tree-node__more">
                  <MoreFilled />
                </el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="add" icon="Plus">新建下级</el-dropdown-item>
                    <el-dropdown-item command="edit" icon="Edit">编辑分组</el-dropdown-item>
                    <el-dropdown-item command="delete" icon="Delete">删除分组</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </template>
        <template #empty>
          <el-empty description="暂无分组数据" />
        </template>
      </el-tree>
      <el-button v-if="isCrud" class="w-full mt-2" type="primary" plain icon="Plus" @click="openAddDialog()"> 新增父级 </el-button>
    </el-card>

    <el-dialog v-model="formDialog.visible" :title="formDialog.title" width="500px" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分组名称" maxlength="30" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入分组编码" maxlength="30" />
        </el-form-item>
        <el-form-item label="排序" prop="orderNum">
          <el-input-number v-model="form.orderNum" :min="0" :max="9999" controls-position="right" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="formDialog.visible = false">取 消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="submitForm"> 保 存 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive, nextTick, getCurrentInstance, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { MoreFilled } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { getGroupTree, addGroup, updateGroup, delGroup, getGroupDetail } from '@/api/securityControl/deviceGroup/index';
import { SysGroupVO, SysGroupForm } from '@/api/securityControl/deviceGroup/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const props = defineProps({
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
  children: 'children'
};

const treeOptions = ref<SysGroupVO[]>([]);

const formRef = ref<FormInstance>();
const form = reactive<SysGroupForm>({
  id: undefined,
  name: '',
  code: '',
  orderNum: 0,
  parentId: 0
});

const formDialog = reactive({
  visible: false,
  title: '新增分组',
  isEdit: false
});

const rules = {
  name: [{ required: true, message: '请输入分组名称', trigger: 'blur' }]
};

const loadTree = async () => {
  treeLoading.value = true;
  try {
    const res = await getGroupTree();
    const data = res.data || [];

    // 计算总设备数
    const countTotal = (nodes: SysGroupVO[]): number => {
      let sum = 0;
      for (const node of nodes) {
        sum += node.deviceNum || 0;
        if (node.children) {
          sum += countTotal(node.children);
        }
      }
      return sum;
    };

    const totalDeviceNum = countTotal(data);

    // 构建顶级“全部分组”节点
    const rootNode: any = {
      id: -1,
      name: '全部分组',
      children: data,
      deviceNum: totalDeviceNum,
      isRoot: true
    };

    treeOptions.value = [rootNode];
  } catch (error) {
    console.error('获取分组树失败', error);
  } finally {
    treeLoading.value = false;
  }
};

const isTextOverflow = (text: string): boolean => {
  return text && text.length > 10;
};

const filterNode = (value: string, data: SysGroupVO) => {
  if (!value) return true;
  return data.name?.includes(value);
};

const handleFilter = () => {
  treeRef.value?.filter(queryName.value);
};

const onNodeClick = (data: SysGroupVO) => {
  emit('node-click', data);
};

const handleCommand = (command: string, data: SysGroupVO) => {
  if (command === 'add') {
    openAddDialog(data);
  } else if (command === 'edit') {
    openEditDialog(data);
  } else if (command === 'delete') {
    handleDelete(data);
  }
};

const resetForm = () => {
  form.id = undefined;
  form.name = '';
  form.code = '';
  form.orderNum = 0;
  form.parentId = undefined; // 修改为 undefined
  formDialog.isEdit = false;
  nextTick(() => {
    formRef.value?.resetFields();
  });
};

const openAddDialog = (target?: SysGroupVO) => {
  resetForm();
  formDialog.isEdit = false;
  if (target) {
    form.parentId = target.id;
    formDialog.title = '新建下级';
  } else {
    // 新增父级时不传 parentId
    form.parentId = undefined;
    formDialog.title = '新增父级';
  }
  formDialog.visible = true;
};

const openEditDialog = async (data: SysGroupVO) => {
  resetForm();
  formDialog.isEdit = true;
  formDialog.title = '编辑分组';

  // 回填数据
  try {
    const res = await getGroupDetail(data.id);
    const detail = res.data;
    form.id = detail.id;
    form.name = detail.name;
    form.code = detail.code;
    form.orderNum = detail.orderNum;
    form.parentId = detail.parentId;
    formDialog.visible = true;
  } catch (e) {
    console.error(e);
  }
};

const submitForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();
  submitLoading.value = true;
  try {
    if (formDialog.isEdit) {
      // 编辑
      await updateGroup(form);
      ElMessage.success('编辑成功');
    } else {
      // 新增
      await addGroup(form);
      ElMessage.success('新增成功');
    }
    formDialog.visible = false;
    await loadTree();
  } finally {
    submitLoading.value = false;
  }
};

const handleDelete = async (data: SysGroupVO) => {
  try {
    await ElMessageBox.confirm(`确定删除【${data.name}】吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await delGroup(data.id);
    ElMessage.success('删除成功');
    await loadTree();
  } catch (error) {}
};

onMounted(() => {
  loadTree();
});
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
    font-size: 14px;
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
    font-size: 14px;
    color: #909399;
    &:hover {
      color: var(--el-color-primary);
    }
  }
  &:hover .tree-node__actions {
    opacity: 1;
  }
}

:deep(.el-card) {
  display: flex;
  flex-direction: column;
  .el-card__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 10px;
  }
  .custom-tree__body {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
