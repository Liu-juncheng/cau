<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="设备名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入设备名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="设备编码" prop="deviceCode">
              <el-input v-model="queryParams.deviceCode" placeholder="请输入设备编码" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="设备类型" prop="deviceType">
              <el-tree-select
                v-model="queryParams.deviceType"
                :data="deviceTypeOptions"
                :props="{ value: 'id', label: 'name', children: 'children' }"
                placeholder="请选择设备类型"
                clearable
                filterable
                check-strictly
                default-expand-all
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="在线状态" prop="onlineStatus">
              <el-select v-model="queryParams.onlineStatus" placeholder="请选择" clearable>
                <el-option label="在线" value="1" />
                <el-option label="离线" value="0" />
              </el-select>
            </el-form-item>
            <el-form-item label="启用状态" prop="enable">
              <el-select v-model="queryParams.enable" placeholder="请选择" clearable>
                <el-option label="启用" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定" prop="binding">
              <el-input v-model="queryParams.binding" placeholder="请输入绑定信息" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <div class="flex flex-justify-between">
      <div class="view-left mr-[16px]">
        <GroupTreeCrud @node-click="handleGroupClick" :isCrud="true"></GroupTreeCrud>
      </div>
      <div class="flex-1 overflow-auto">
        <el-card shadow="never" class="flex-1 flex flex-col table-card">
          <template #header>
            <div class="flex justify-between items-center">
              <div class="flex gap-2">
                <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
                <!-- <el-button plain icon="Plus">导入</el-button>

                <el-dropdown class="ml-[6px]" placement="bottom" @command="handleCommand" :disabled="multiple">
                  <el-button>批量操作</el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="disable">批量禁用</el-dropdown-item>
                      <el-dropdown-item command="enable">批量启用</el-dropdown-item>
                      <el-dropdown-item command="group">批量分组</el-dropdown-item>
                      <el-dropdown-item command="delete">批量删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown> -->
              </div>
              <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
            </div>
          </template>

          <el-table
            v-loading="loading"
            border
            show-overflow-tooltip
            :data="deviceList"
            class="flex-1"
            height="100%"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="设备名称" align="center" prop="name">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleDetail(row)">{{ row.name }}</el-button>
              </template>
            </el-table-column>
            <el-table-column label="设备编码" align="center" prop="deviceCode" />
            <el-table-column label="设备类型" align="center" prop="deviceTypeName" />
            <el-table-column label="分组" align="center" prop="groupName" />
            <el-table-column label="绑定" align="center">
              <template #default="{ row }">
                {{ formatBinding(row) }}
              </template>
            </el-table-column>
            <el-table-column label="在线状态" align="center" prop="onlineState">
              <template #default="{ row }">
                <el-tag v-if="row.onlineState === '1'" type="success">在线</el-tag>
                <el-tag v-else-if="row.onlineState === '0'" type="info">离线</el-tag>
                <span v-else>--</span>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" align="center" prop="createTime" />
            <el-table-column label="启用状态" align="center" prop="enable">
              <template #default="{ row }">
                <el-switch v-model="row.enable" :active-value="1" :inactive-value="0" disabled />
              </template>
            </el-table-column>

            <el-table-column label="操作" align="center" fixed="right" width="150">
              <template #default="scope">
                <el-tooltip content="修改" placement="top">
                  <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
                </el-tooltip>
                <el-tooltip content="删除" placement="top">
                  <el-button link type="primary" @click="handleDelete(scope.row)">删除</el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <div class="mt-4 flex justify-end">
            <pagination
              v-show="total > 0"
              v-model:page="queryParams.pageNum"
              v-model:limit="queryParams.pageSize"
              :total="total"
              @pagination="getList"
            />
          </div>
        </el-card>
      </div>

      <!-- 添加或修改设备对话框 -->
      <el-dialog :title="dialog.title" v-model="dialog.visible" width="40%" append-to-body @closed="resetForm">
        <el-form ref="deviceFormRef" :model="form" :rules="rules" label-width="auto" label-position="top">
          <SplitTitle title="基本信息" class="mb-[16px]" :fontBold="false" />
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入设备名称" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="设备编码" prop="deviceCode">
                <el-input v-model="form.deviceCode" placeholder="请输入设备编码" maxlength="50" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备类型" prop="deviceType">
                <el-tree-select
                  v-model="queryParams.deviceType"
                  :data="deviceTypeOptions"
                  :props="{ value: 'id', label: 'name', children: 'children' }"
                  placeholder="请选择设备类型"
                  clearable
                  filterable
                  check-strictly
                  default-expand-all
                  class="w-full"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分组" prop="groupId">
                <el-tree-select
                  v-model="form.groupId"
                  :data="groupTreeOptions"
                  :props="{ label: 'name', children: 'children' }"
                  value-key="id"
                  placeholder="请选择分组"
                  check-strictly
                  default-expand-all
                  class="w-full"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" maxlength="200" show-word-limit />
              </el-form-item>
            </el-col>
          </el-row>

          <SplitTitle title="设备绑定" class="mb-[16px]" :fontBold="false" />
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="绑定部门" prop="deptId">
                <el-tree-select
                  v-model="form.deptId"
                  :data="deptTreeOptions"
                  :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                  value-key="id"
                  placeholder="请选择部门"
                  check-strictly
                  default-expand-all
                  class="w-full"
                  clearable
                  @change="handleDeptChange"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="绑定人员" prop="userId">
                <el-select v-model="form.userId" placeholder="请选择人员" class="w-full" filterable clearable :disabled="!form.deptId">
                  <el-option v-for="item in userOptions" :key="item.userId" :label="item.nickName" :value="item.userId" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="submitForm">确 定</el-button>
            <el-button @click="cancel">取 消</el-button>
          </div>
        </template>
      </el-dialog>

      <!-- 批量分组对话框 -->
      <el-dialog title="批量分组" v-model="batchGroupDialog.visible" width="30%" append-to-body>
        <el-form label-width="80px">
          <el-form-item label="选择分组">
            <el-tree-select
              v-model="batchGroupDialog.groupId"
              :data="groupTreeOptions"
              :props="{ label: 'name', children: 'children' }"
              value-key="id"
              placeholder="请选择分组"
              check-strictly
              default-expand-all
              class="w-full"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="submitBatchGroup">确 定</el-button>
            <el-button @click="batchGroupDialog.visible = false">取 消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="DeviceManage" lang="ts">
import { ref, reactive, toRefs, onMounted, getCurrentInstance, ComponentInternalInstance } from 'vue';
import { useRouter } from 'vue-router';
import {
  listDevice,
  addDevice,
  getDevice,
  updateDevice,
  delDevice,
  batchDelDevice,
  batchEnableDevice,
  batchDisableDevice,
  batchGroupDevice
} from '@/api/securityControl/deviceManage/index';
import { SysDeviceForm, SysDeviceQuery, SysDeviceVO } from '@/api/securityControl/deviceManage/types';
import { getDeviceTypeTree } from '@/api/securityControl/deviceType/index';
import { getGroupTree } from '@/api/securityControl/deviceGroup/index';
import { SysGroupVO } from '@/api/securityControl/deviceGroup/types';
import { listDept, getDept } from '@/api/system/dept';
import { listUserByDeptId } from '@/api/system/user/index';
import { UserVO } from '@/api/system/user/types';
import { DeptTreeVO } from '@/api/system/dept/types';
import { DeptVO } from '@/api/system/dept/types';
import GroupTreeCrud from './groupTreeCrud.vue';
import { SysDeviceTypeVO } from '@/api/securityControl/deviceType/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const deviceList = ref<SysDeviceVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const ids = ref<(number | string)[]>([]);
const single = ref(true);
const multiple = ref(true);

const queryFormRef = ref<ElFormInstance>();
const deviceFormRef = ref<ElFormInstance>();

const deviceTypeOptions = ref<SysDeviceTypeVO[]>([]);
const groupTreeOptions = ref<SysGroupVO[]>([]);
const deptTreeOptions = ref<DeptTreeVO[]>([]);
const userOptions = ref<UserVO[]>([]);

const initFormData: SysDeviceForm = {
  id: undefined,
  name: '',
  deviceCode: '',
  deviceType: undefined,
  groupId: undefined,
  deptId: undefined,
  userId: undefined,
  bizType: 'device', //业务类型目前固定传参
  enable: 1,
  remark: ''
};

const data = reactive<{
  form: SysDeviceForm;
  queryParams: SysDeviceQuery;
  rules: any;
}>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 20,
    name: '',
    deviceCode: '',
    deviceType: undefined,
    enable: undefined,
    onlineStatus: undefined,
    binding: '',
    groupId: undefined
  },
  rules: {
    name: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
    deviceCode: [{ required: true, message: '设备编码不能为空', trigger: 'blur' }],
    deviceType: [{ required: true, message: '设备类型不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = reactive({
  visible: false,
  title: ''
});

const batchGroupDialog = reactive({
  visible: false,
  groupId: undefined as number | string | undefined
});

/** 查询设备列表 */
const getList = async () => {
  console.log('deviceList.value =2222', deviceList.value);
  loading.value = true;
  try {
    const res = await listDevice(queryParams.value);

    deviceList.value = res.data.records || [];
    console.log('deviceList.value =', deviceList.value);
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.groupId = null;
  handleQuery();
};

const loadOptions = async () => {
  const typeRes = await getDeviceTypeTree({});
  deviceTypeOptions.value = (typeRes.data as any) || [];
  console.log('typeRes-设备类型', deviceTypeOptions.value);

  const groupRes = await getGroupTree();
  groupTreeOptions.value = groupRes.data || [];
  console.log('groupTreeRes-设备组', groupTreeOptions.value);

  const deptRes = await listDept();
  const treeData = proxy?.handleTree<DeptVO>(deptRes.data, 'deptId');
  deptTreeOptions.value = treeData || [];
};

const handleGroupClick = (node: any) => {
  if (node.id === -1) {
    queryParams.value.groupId = undefined;
  } else {
    queryParams.value.groupId = node.id;
  }
  handleQuery();
};

const handleDeptChange = async (val: any) => {
  form.value.userId = undefined;
  userOptions.value = [];
  if (val) {
    const res = await listUserByDeptId(val);
    userOptions.value = res.data || [];
  }
};

/** 新增按钮操作 */
const handleAdd = () => {
  resetForm();
  dialog.visible = true;
  dialog.title = '添加设备';
  form.value = { ...initFormData };
};

/** 修改按钮操作 */
const handleUpdate = async (row: SysDeviceVO) => {
  resetForm();
  dialog.visible = true;
  dialog.title = '修改设备';
  const res = await getDevice(row.id!);
  form.value = { ...res.data };
  if (form.value.deptId) {
    const userRes = await listUserByDeptId(form.value.deptId);
    userOptions.value = userRes.data || [];
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: SysDeviceVO[]) => {
  ids.value = selection.map((item) => item.id!);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 批量操作指令 */
const handleCommand = (command: string) => {
  if (command === 'disable') {
    handleBatchDisable();
  } else if (command === 'enable') {
    handleBatchEnable();
  } else if (command === 'delete') {
    handleBatchDelete();
  } else if (command === 'group') {
    handleBatchGroup();
  }
};

/** 批量禁用 */
const handleBatchDisable = async () => {
  await proxy?.$modal.confirm(`确认是否批量禁用选中的${ids.value.length}个设备?`);
  await batchDisableDevice(ids.value);
  proxy?.$modal.msgSuccess('批量禁用成功');
  getList();
};

/** 批量启用 */
const handleBatchEnable = async () => {
  await proxy?.$modal.confirm(`确认是否批量启用选中的${ids.value.length}个设备?`);
  await batchEnableDevice(ids.value);
  proxy?.$modal.msgSuccess('批量启用成功');
  getList();
};

/** 批量删除 */
const handleBatchDelete = async () => {
  await proxy?.$modal.confirm(`确认是否批量删除选中的${ids.value.length}个设备?`);
  await batchDelDevice(ids.value);
  proxy?.$modal.msgSuccess('批量删除成功');
  getList();
};

/** 批量分组 */
const handleBatchGroup = () => {
  batchGroupDialog.groupId = undefined;
  batchGroupDialog.visible = true;
};

/** 提交批量分组 */
const submitBatchGroup = async () => {
  if (!batchGroupDialog.groupId) {
    proxy?.$modal.msgError('请选择分组');
    return;
  }
  await batchGroupDevice({
    ids: ids.value,
    groupId: batchGroupDialog.groupId
  });
  proxy?.$modal.msgSuccess('批量分组成功');
  batchGroupDialog.visible = false;
  getList();
};

/** 提交表单 */
const submitForm = () => {
  deviceFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await updateDevice(form.value);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addDevice(form.value);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: SysDeviceVO) => {
  await proxy?.$modal.confirm(`确认删除设备"${row.name}"?`);
  await delDevice(row.id!);
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

/** 跳转详情 */
const handleDetail = (row: SysDeviceVO) => {
  router.push({ name: 'DeviceDetail', params: { id: row.id } });
};

/** 取消按钮 */
const cancel = () => {
  dialog.visible = false;
  resetForm();
};

const resetForm = () => {
  deviceFormRef.value?.resetFields();
  form.value = { ...initFormData };
  userOptions.value = [];
};

const formatBinding = (row: SysDeviceVO) => {
  return row.userId ? '已绑定' : '未绑定';
};

onMounted(() => {
  console.log('初始化1--11111 ', 11);
  getList();
  loadOptions();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.view-left {
  width: 260px;
  background: #fff;
}

.table-card {
  :deep(.el-card__body) {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding-bottom: 0;
  }
}
</style>
