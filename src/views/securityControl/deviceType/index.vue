<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="类型名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入类型名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <div class="mb-[10px]">
        <el-button type="primary" icon="Plus" @click="handleAdd()">新增</el-button>
      </div>
      <el-table
        v-loading="loading"
        :data="deviceTypeList"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        border
        style="height: 100vh"
        default-expand-all
      >
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="类型名称" prop="name" :show-overflow-tooltip="true" />
        <el-table-column label="类型编码" align="center" prop="typeCode" />
        <el-table-column label="数据(项)" align="center" prop="itemNums" />
        <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
        <el-table-column label="操作" align="center" width="250" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button link type="primary" @click="handleAdd(scope.row)">新建下级</el-button>
            <el-button link type="primary" @click="handleDetail(scope.row)">查看</el-button>
            <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 设备类型 添加/修改/查看 对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="1000px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="dialog.type === 'view'">
        <el-row>
          <el-col :span="12">
            <el-form-item label="父级类型" prop="parentId">
              <el-tree-select
                v-model="form.parentId"
                :data="deviceTypeOptions"
                :props="{ value: 'id', label: 'name', children: 'children' }"
                value-key="id"
                placeholder="请选择父级类型"
                check-strictly
                filterable
                default-expand-all
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入类型名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型编码" prop="typeCode">
              <el-input v-model="form.typeCode" placeholder="请输入类型编码" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 数据项信息列表 -->
        <div class="sub-title-bar">
          <span class="title">数据信息</span>
          <el-button type="primary" link icon="Plus" @click="handleAddDeviceItemRow" v-if="dialog.type !== 'view'">新建</el-button>
        </div>
        <el-table :data="form.itemTypeList" border style="margin-top: 10px">
          <el-table-column label="序号" type="index" width="60" align="center" />
          <el-table-column label="数据名称" align="center" min-width="180">
            <template #default="scope">
              <el-select
                v-if="dialog.type !== 'view'"
                v-model="scope.row.itemName"
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入数据名称"
                @change="(val) => handleItemNameChange(val, scope.row)"
                @focus="getDeviceItemOptions"
              >
                <el-option v-for="item in deviceItemOptions" :key="item.id" :label="item.itemName" :value="item.itemName" />
              </el-select>
              <span v-else>{{ scope.row.itemName }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数据编码" align="center">
            <template #default="scope">
              <el-input v-if="dialog.type !== 'view'" v-model="scope.row.itemType" placeholder="请输入数据编码" />
              <span v-else>{{ scope.row.itemType }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数据单位" align="center">
            <template #default="scope">
              <el-input v-if="dialog.type !== 'view'" v-model="scope.row.unit" placeholder="请输入数据单位" />
              <span v-else>{{ scope.row.unit }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" width="150" v-if="dialog.type !== 'view'">
            <template #default="scope">
              <el-button link type="primary" @click="handleSaveItem(scope.row)">保存</el-button>
              <el-button link type="primary" @click="handleCancelItem(scope.row, scope.$index)">取消</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm" v-if="dialog.type !== 'view'">确 认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="DeviceType">
import {
  getDeviceTypeList,
  getDeviceTypeDetail,
  addDeviceType,
  updateDeviceType,
  delDeviceType,
  getDeviceTypeTree
} from '@/api/securityControl/deviceType';
import { addDeviceItem, getDeviceItemList, updateDeviceItem } from '@/api/securityControl/deviceItem';

import { SysDeviceTypeVO, SysDeviceTypeForm, SysDeviceTypeQuery } from '@/api/securityControl/deviceType/types';
import { SysItemTypeVO } from '@/api/securityControl/deviceItem/types';
import { ElMessage, ElMessageBox } from 'element-plus';
import { handleTree } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const deviceTypeList = ref<SysDeviceTypeVO[]>([]);
const deviceTypeOptions = ref<SysDeviceTypeVO[]>([]);
const deviceItemOptions = ref<SysItemTypeVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

const queryParams = ref<SysDeviceTypeQuery>({
  pageNum: 1,
  pageSize: 30,
  name: ''
});

const queryFormRef = ref();
const formRef = ref();

interface DeviceTypeFormExtended extends SysDeviceTypeForm {
  remark?: string;
  itemTypeList: SysItemTypeVO[];
}

const form = ref<DeviceTypeFormExtended>({
  id: undefined,
  parentId: undefined,
  typeCode: '',
  name: '',
  remark: '',
  itemTypes: [],
  itemTypeList: []
});

const rules = {
  name: [{ required: true, message: '类型名称不能为空', trigger: 'blur' }],
  typeCode: [{ required: true, message: '类型编码不能为空', trigger: 'blur' }]
};

const dialog = ref({
  visible: false,
  title: '',
  type: '' // add | edit | view
});

const getList = async () => {
  loading.value = true;
  try {
    const res: any = await getDeviceTypeList(queryParams.value);
    if (res.data?.records) {
      deviceTypeList.value = handleTree(res.data.records, 'id', 'parentId');
      total.value = res.data.total;
    } else {
      deviceTypeList.value = [];
      total.value = 0;
    }
  } finally {
    loading.value = false;
  }
};

const getTreeOptions = async () => {
  const res = await getDeviceTypeTree();
  deviceTypeOptions.value = res.data || [];
};

const getDeviceItemOptions = async () => {
  const res: any = await getDeviceItemList({ pageNum: 1, pageSize: 999 });
  if (res.data?.records) {
    deviceItemOptions.value = res.data.records;
  }
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleAdd = (row?: SysDeviceTypeVO) => {
  resetForm();
  getTreeOptions();
  getDeviceItemOptions();

  if (row?.id) {
    form.value.parentId = row.id;
  }

  dialog.value = {
    visible: true,
    title: '新增设备类型',
    type: 'add'
  };
};

const handleDetail = async (row: SysDeviceTypeVO) => {
  resetForm();
  const res = await getDeviceTypeDetail(row.id);
  fillForm(res.data);

  dialog.value = {
    visible: true,
    title: '查看设备类型',
    type: 'view'
  };
};

const handleUpdate = async (row: SysDeviceTypeVO) => {
  resetForm();
  getTreeOptions();
  getDeviceItemOptions();

  const res = await getDeviceTypeDetail(row.id);
  fillForm(res.data);

  dialog.value = {
    visible: true,
    title: '编辑设备类型',
    type: 'edit'
  };
};

const fillForm = (data: SysDeviceTypeVO) => {
  form.value = {
    id: data.id,
    parentId: data.parentId,
    typeCode: data.typeCode,
    name: data.name,
    remark: (data as any).remark,
    itemTypes: [],
    itemTypeList: data.itemTypes ? [...data.itemTypes] : []
  };
};

const handleDelete = (row: SysDeviceTypeVO) => {
  ElMessageBox.confirm(`确认删除名称为"${row.name}"的数据项？`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await delDeviceType(row.id);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  });
};

const submitForm = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return;

    form.value.itemTypes = form.value.itemTypeList.map((item) => item.itemType);

    if (form.value.id) {
      await updateDeviceType(form.value);
      proxy?.$modal.msgSuccess('修改成功');
    } else {
      await addDeviceType(form.value);
      proxy?.$modal.msgSuccess('新增成功');
    }

    dialog.value.visible = false;
    getList();
  });
};

const resetForm = () => {
  form.value = {
    id: undefined,
    parentId: undefined,
    typeCode: '',
    name: '',
    remark: '',
    itemTypes: [],
    itemTypeList: []
  };
  formRef.value?.resetFields();
};

const handleAddDeviceItemRow = () => {
  form.value.itemTypeList.push({
    id: '',
    itemName: '',
    itemType: '',
    unit: '',
    energyType: ''
  });
};

const handleItemNameChange = (val: string, row: SysItemTypeVO) => {
  const found = deviceItemOptions.value.find((item) => item.itemName === val);
  if (found) {
    row.id = found.id;
    row.itemType = found.itemType;
    row.unit = found.unit;
  } else {
    row.id = '';
  }
};

const handleSaveItem = async (row: SysItemTypeVO) => {
  if (!row.itemName || !row.itemType) {
    ElMessage.warning('请填写完整数据名称和编码');
    return;
  }

  if (row.id) {
    await updateDeviceItem(row);
    proxy?.$modal.msgSuccess('更新成功');
  } else {
    await addDeviceItem(row);
    proxy?.$modal.msgSuccess('新增成功');
    getDeviceItemOptions();
  }
};

const handleCancelItem = (row: SysItemTypeVO) => {
  row.itemName = '';
  row.itemType = '';
  row.unit = '';
  row.id = '';
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
  height: 100%;
}
.sub-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 8px;
  margin-bottom: 8px;
  .title {
    font-weight: bold;
    font-size: 14px;
    color: #606266;
  }
}
</style>
