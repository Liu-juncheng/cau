<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="仓库名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入仓库名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="负责人" prop="contact">
              <el-select v-model="queryParams.contact" placeholder="请选择负责人" clearable filterable>
                <el-option v-for="user in userList" :key="user.userId" :label="user.nickName" :value="user.nickName" />
              </el-select>
            </el-form-item>
            <el-form-item label="供应站" prop="shopId">
              <el-tree-select
                default-expand-all
                v-model="queryParams.shopId"
                :data="deptList"
                clearable
                placeholder="请选择"
                :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                check-strictly
                :render-after-expand="false"
              />
            </el-form-item>
            <el-form-item label="状态" prop="enable">
              <el-select v-model="queryParams.enable" placeholder="请选择状态" clearable>
                <el-option label="启用" :value="true" />
                <el-option label="未启用" :value="false" />
              </el-select>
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
      <div class="flex-1 overflow-auto">
        <el-card shadow="never">
          <template #header>
            <el-row :gutter="10" class="mb8">
              <el-col :span="2">
                <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
              </el-col>
              <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
            </el-row>
          </template>

          <el-table
            style="height: 100vh"
            v-loading="loading"
            border
            show-overflow-tooltip
            :data="warehouseList"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="仓库名称" align="center" prop="name" />
            <el-table-column label="所属供应站" align="center" prop="shopName" width="100" />
            <el-table-column label="地址" align="center" prop="address" />
            <el-table-column label="负责人" align="center" prop="contact" />
            <el-table-column label="备注" align="center" prop="introduction" />
            <el-table-column label="状态" align="center" prop="enable">
              <template #default="{ row }">
                <el-switch v-model="row.enable" disabled :active-value="true" :inactive-value="false" />
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" fixed="right" width="180">
              <template #default="scope">
                <el-tooltip content="修改" placement="top">
                  <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
                </el-tooltip>
                <el-tooltip content="仓位管理" placement="top">
                  <el-button link type="primary" @click="handlePositionManage(scope.row)">仓位管理</el-button>
                </el-tooltip>
                <el-tooltip content="删除" placement="top">
                  <el-button link type="primary" @click="handleDelete(scope.row)">删除</el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="getList"
          />
        </el-card>
      </div>

      <!-- 添加或修改仓库对话框 -->
      <el-dialog :title="dialog.title" v-model="dialog.visible" width="800px" append-to-body>
        <!-- 仓库表单 -->
        <template v-if="dialog.type === 'warehouse'">
          <el-form ref="warehouseFormRef" :model="form" :rules="rules" label-width="100px">
            <el-form-item label="仓库名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入仓库名称" />
            </el-form-item>

            <el-form-item label="所属供应站" prop="shopId">
              <el-tree-select
                default-expand-all
                v-model="form.shopId"
                :data="deptList"
                clearable
                placeholder="请选择"
                :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                check-strictly
                :render-after-expand="false"
                style="width: 100%"
                @change="handleShopChange"
              />
            </el-form-item>
            <el-form-item label="负责人" prop="contact">
              <el-select
                v-model="form.contact"
                placeholder="请先选择所属供应站"
                clearable
                filterable
                :disabled="!form.shopId"
                :loading="userLoading"
                style="width: 100%"
              >
                <el-option v-for="user in userList" :key="user.userId" :label="user.nickName" :value="user.nickName" />
              </el-select>
            </el-form-item>
            <el-form-item label="市区街道">
              <el-cascader
                clearable
                placeholder="市区街道"
                popper-class="cascader-popper"
                v-model="form.areaPathIds"
                :props="cascaderProps"
                style="width: 100%"
                :options="cascaderOptions"
                @change="handleCascaderChange"
                filterable
                ref="cascaderRef"
              />
            </el-form-item>
            <el-form-item label="地址" prop="address">
              <el-input v-model="form.address" placeholder="请输入地址" />
            </el-form-item>
            <el-form-item label="状态" prop="enable">
              <el-switch v-model="form.enable" :active-value="true" :inactive-value="false" />
            </el-form-item>
            <el-form-item label="备注" prop="introduction">
              <el-input v-model="form.introduction" type="textarea" placeholder="请输入备注" />
            </el-form-item>
          </el-form>
        </template>

        <!-- 仓位管理 -->
        <template v-else-if="dialog.type === 'position'">
          <el-table v-loading="positionLoading" border :data="positionList" style="width: 100%">
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="仓位名称" align="center">
              <template #default="scope">
                <el-input
                  v-if="scope.row.editing"
                  v-model="scope.row.name"
                  @blur="handlePositionNameBlur(scope.row)"
                  @keyup.enter="handlePositionNameBlur(scope.row)"
                />
                <span v-else @click="handlePositionNameEdit(scope.row)" style="cursor: pointer">
                  {{ scope.row.name || '' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="100">
              <template #default="scope">
                <el-button link type="danger" @click="handlePositionDelete(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" icon="Plus" class="mt-[16px] w-[100%]" @click="handleAddPosition">新增仓位</el-button>
        </template>

        <!-- footer 单独写！根据 type 控制 -->
        <template #footer>
          <div class="dialog-footer">
            <template v-if="dialog.type === 'warehouse'">
              <el-button type="primary" @click="submitForm">确 定</el-button>
              <el-button @click="cancel">取 消</el-button>
            </template>

            <template v-else-if="dialog.type === 'position'">
              <el-button @click="cancel">关 闭</el-button>
            </template>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="Warehouse" lang="ts">
import { areaTree } from '@/api/infoManage/workOrderManage/index';
import { getWarehouseList, addWarehouse, updateWarehouse, delWarehouse, getWarehouseDetail } from '@/api/storeManage/warehouseManage/index';
import { WarehouseForm, WarehouseQuery, WarehouseVO } from '@/api/storeManage/warehouseManage/types';
import { getPositionList, addPosition, updatePosition, delPosition } from '@/api/storeManage/storePosition/index';
import { PositionVO, PositionForm } from '@/api/storeManage/storePosition/types';
import { listDept, getDept } from '@/api/system/dept';
import { DeptVO } from '@/api/system/dept/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import { listUserByRole } from '@/api/system/user/index';
import type { UserVO } from '@/api/system/user/types';

const warehouseList = ref<WarehouseVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const deptList = ref<any[]>([]);
const userList = ref<UserVO[]>([]);
const userLoading = ref(false);

const queryFormRef = ref<ElFormInstance>();
const warehouseFormRef = ref<ElFormInstance>();

const cascaderRef = ref(null);
const cascaderOptions = ref(null);
const cascaderProps = reactive({
  expandTrigger: 'hover',
  emitPath: true,
  value: 'id',
  label: 'label'
});

const initFormData: WarehouseForm = {
  name: '',
  contact: '',
  shopId: undefined,
  address: '',
  introduction: '',
  cityCode: '',
  districtCode: '',
  streetCode: '',
  enable: true
};

const data = reactive<PageData<WarehouseForm, WarehouseQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    name: '',
    contact: '',
    enable: undefined,
    shopId: undefined,
    status: ''
  },
  rules: {
    name: [{ required: true, message: '仓库名称不能为空', trigger: 'blur' }],
    shopId: [{ required: true, message: '所属供应站不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  visible: false,
  title: '',
  type: '' // 'warehouse' | 'position'
});

// 仓位管理相关
const positionList = ref<PositionVO[]>([]);
const positionLoading = ref(false);
const currentWarehouseId = ref<number | string | undefined>(undefined);

/** 查询仓库列表 */
const getList = async () => {
  loading.value = true;
  const res = await getWarehouseList(queryParams.value);

  warehouseList.value = res.rows || [];
  total.value = res.total || 0;
  loading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

// 多选框选中数据
const handleSelectionChange = (selection: WarehouseVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.visible = true;
  dialog.value.title = '添加仓库';
  dialog.value.type = 'warehouse';
  form.value = { ...initFormData };
  userList.value = []; // 清空用户列表
};

/** 修改按钮操作 */
const handleUpdate = async (row: WarehouseVO) => {
  dialog.value.visible = true;
  dialog.value.title = '修改仓库';
  dialog.value.type = 'warehouse';
  await getCascaderOptions();
  const res = await getWarehouseDetail(row.id);
  const formData = res.data;
  form.value = { ...formData };
  nextTick(() => {
    form.value.areaPathIds = [formData.cityCode, formData.districtCode, formData.streetCode];
  });
  // 加载人员列表 - 使用详情接口返回的 shopId
  if (formData.shopId) {
    await getUserListByDept(formData.shopId);
  }
};

/** 仓位管理按钮操作 */
const handlePositionManage = async (row: WarehouseVO) => {
  dialog.value.visible = true;
  dialog.value.title = '仓位管理';
  dialog.value.type = 'position';
  currentWarehouseId.value = row.id;
  await getPositionListData();
};

/** 提交表单 */
const submitForm = () => {
  warehouseFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // 准备提交的数据，排除 areaPathIds 字段
      const { areaPathIds, ...submitData } = form.value;

      if (form.value.id) {
        await updateWarehouse(submitData);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addWarehouse(submitData);
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.value.visible = false;
      getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: WarehouseVO) => {
  const _ids = row.id || ids.value;
  await proxy?.$modal.confirm('确认删除该仓库？');
  await delWarehouse(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  getList();
};

/** 取消按钮 */
const cancel = () => {
  dialog.value.visible = false;
  if (dialog.value.type === 'warehouse') {
    warehouseFormRef.value?.resetFields();
  } else {
    positionList.value = [];
    currentWarehouseId.value = undefined;
  }
};

/** 查询仓位列表 */
const getPositionListData = async () => {
  positionLoading.value = true;
  try {
    const warehouseId = currentWarehouseId.value;
    const res = await getPositionList(null, warehouseId);
    positionList.value = (res.rows || []).map((item: PositionVO) => ({
      ...item,
      editing: false
    }));
  } catch (error) {
    console.error('查询仓位列表失败:', error);
  } finally {
    positionLoading.value = false;
  }
};

/** 新增仓位 */
const handleAddPosition = () => {
  const newPosition: PositionVO & { editing: boolean } = {
    id: undefined,
    name: '',
    code: '',
    editing: true
  };
  positionList.value.push(newPosition);
  // 等待DOM更新后聚焦到输入框
  nextTick(() => {
    const inputs = document.querySelectorAll('.el-input__inner');
    if (inputs.length > 0) {
      const lastInput = inputs[inputs.length - 1] as HTMLInputElement;
      lastInput?.focus();
    }
  });
};

/** 仓位名称编辑 */
const handlePositionNameEdit = (row: PositionVO & { editing: boolean }) => {
  row.editing = true;
};

/** 仓位名称失焦保存 */
const handlePositionNameBlur = async (row: PositionVO & { editing: boolean }) => {
  if (!row.name || row.name.trim() === '') {
    proxy?.$modal.msgError('仓位名称不能为空');
    row.editing = true;
    return;
  }
  row.editing = false;

  try {
    if (row.id) {
      // 更新仓位
      await updatePosition({
        id: row.id,
        name: row.name,
        code: row.code || row.name,
        warehouseId: currentWarehouseId.value
      } as any);
      proxy?.$modal.msgSuccess('更新成功');
      // 重新查询列表以确保数据同步
      await getPositionListData();
    } else {
      // 新增仓位
      await addPosition({
        name: row.name,
        code: row.code || row.name,
        warehouseId: currentWarehouseId.value
      } as any);
      proxy?.$modal.msgSuccess('新增成功');
      // 重新查询列表以获取新增的id
      await getPositionListData();
    }
  } catch (error) {
    console.error('保存仓位失败:', error);
    proxy?.$modal.msgError('保存失败');
    row.editing = true;
  }
};

/** 删除仓位 */
const handlePositionDelete = async (row: PositionVO) => {
  if (!row.id) {
    // 如果是新增未保存的行，直接删除
    const index = positionList.value.findIndex((item) => item === row);
    if (index > -1) {
      positionList.value.splice(index, 1);
    }
    return;
  }

  try {
    await proxy?.$modal.confirm('确认删除该仓位？');
    await delPosition(row.id);
    proxy?.$modal.msgSuccess('删除成功');
    await getPositionListData();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除仓位失败:', error);
    }
  }
};

// 街道级（第 3 级）不再向下,后端只给了前三级的字段
const trimToThirdLevel = (list = []) => {
  return list.map((item) => {
    const node = { ...item };
    if (node.type === 5) {
      delete node.children;
      return node;
    }
    if (node.children && node.children.length) {
      node.children = trimToThirdLevel(node.children);
    }
    return node;
  });
};

//获取行政区域
async function getCascaderOptions() {
  const res = await areaTree();
  cascaderOptions.value = trimToThirdLevel(res.data || []);
  console.log('行政区域-list', cascaderOptions.value);
}

const handleCascaderChange = (val) => {
  console.log('val-改变获取', val);
  // 根据选择的层级设置对应的编码
  if (val && val.length > 0) {
    // 市级编码
    form.value.cityCode = val[0] || '';
    // 区县编码
    form.value.districtCode = val[1] || '';
    // 街道编码
    form.value.streetCode = val[2] || '';
  } else {
    form.value.cityCode = '';
    form.value.districtCode = '';
    form.value.streetCode = '';
  }
};

/** 查询部门列表 */
const getDepList = async () => {
  loading.value = true;
  const res = await listDept();
  if (res.data) {
    const treeData = proxy?.handleTree<DeptVO>(res.data, 'deptId');
    deptList.value = treeData || [];
    console.log('部门列表返回==', deptList.value);
  }
  loading.value = false;
};

/** 根据部门ID查询用户列表 */
const getUserListByDept = async (deptId: number | undefined) => {
  if (!deptId) {
    userList.value = [];
    form.value.contact = '';
    return;
  }
  userLoading.value = true;
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    userList.value = res.rows || [];
    console.log('用户列表返回==', userList.value);
  } catch (error) {
    console.error('查询用户列表失败:', error);
    userList.value = [];
  } finally {
    userLoading.value = false;
  }
};

/** 供应站变化时触发 */
const handleShopChange = async (value: number | undefined) => {
  // 清空负责人
  form.value.contact = '';
  // 加载对应的用户列表
  await getUserListByDept(value);
};

/** 查询用户列表 */
const getUserList = async () => {
  try {
    const res = await listUserByRole({ excludeRoleIds: 6 });
    console.log('用户列表返回==', res);
    userList.value = res.rows || [];
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
};

onMounted(async () => {
  await getDepList();
  await getUserList();
  await getList();
  await getCascaderOptions();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
</style>
