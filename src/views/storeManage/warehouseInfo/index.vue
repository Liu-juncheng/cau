<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="仓库名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入仓库名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="仓库编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入仓库编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never" >
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate">编辑</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="warehouseList" show-overflow-tooltip @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="仓库名称" align="center" prop="name" />
        <el-table-column label="仓库编号" align="center" prop="code" />
        <el-table-column label="仓库联系人" align="center" prop="contact" />
        <el-table-column label="仓库联系电话" align="center" prop="tel" />
        <el-table-column label="仓库城市编码" align="center" prop="cityCode" />
        <el-table-column label="仓库区县编码" align="center" prop="districtCode" />
        <el-table-column label="仓库街道/镇编码" align="center" prop="streetCode" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="仓库名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入仓库编号" />
        </el-form-item>
        <el-form-item label="仓库联系人" prop="contact">
          <el-input v-model="form.contact" placeholder="请输入仓库联系人" />
        </el-form-item>
        <el-form-item label="仓库联系电话" prop="tel">
          <el-input v-model="form.tel" placeholder="请输入仓库联系电话" />
        </el-form-item>
        <el-form-item label="仓库城市编码" prop="cityCode">
          <el-input v-model="form.cityCode" placeholder="请输入仓库城市编码" />
        </el-form-item>
        <el-form-item label="仓库区县编码" prop="districtCode">
          <el-input v-model="form.districtCode" placeholder="请输入仓库区县编码" />
        </el-form-item>
        <el-form-item label="仓库街道/镇编码" prop="streetCode">
          <el-input v-model="form.streetCode" placeholder="请输入仓库街道/镇编码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WarehouseInfo" lang="ts">
import { WarehouseInfoForm, WarehouseInfoQuery, WarehouseInfoVO } from '@/api/storeManage/warehouseInfo/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const warehouseList = ref<WarehouseInfoVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();

const initFormData: WarehouseInfoForm = {
  name: '',
  code: '',
  contact: '',
  tel: '',
  cityCode: '',
  districtCode: '',
  streetCode: ''
};

const data = reactive<PageData<WarehouseInfoForm, WarehouseInfoQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    name: '',
    code: ''
  },
  rules: {
    name: [{ required: true, message: '仓库名称不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '仓库编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 弹窗相关
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

/** 查询仓库信息列表 */
const getList = async () => {
  loading.value = true;

  //   const res = await getWarehouseInfoList(queryParams.value);
  //   warehouseList.value = res.rows || [];
  //   total.value = res.total || 0;

  // 模拟数据
  const mockData: WarehouseInfoVO[] = [
    {
      id: 1,
      name: '北京一号仓库',
      code: 'BJ001',
      contact: '张三',
      tel: '010-12345678',
      cityCode: '110000',
      districtCode: '110100',
      streetCode: '110101',
      createTime: '',
      updateTime: '',
      createBy: '',
      updateBy: ''
    },
    {
      id: 2,
      name: '上海二号仓库',
      code: 'SH002',
      contact: '李四',
      tel: '021-87654321',
      cityCode: '310000',
      districtCode: '310100',
      streetCode: '310101',
      createTime: '',
      updateTime: '',
      createBy: '',
      updateBy: ''
    },
    {
      id: 3,
      name: '广州三号仓库',
      code: 'GZ003',
      contact: '王五',
      tel: '020-11111111',
      cityCode: '440000',
      districtCode: '440100',
      streetCode: '440101',
      createTime: '',
      updateTime: '',
      createBy: '',
      updateBy: ''
    },
    {
      id: 4,
      name: '深圳四号仓库',
      code: 'SZ004',
      contact: '赵六',
      tel: '0755-22222222',
      cityCode: '440000',
      districtCode: '440300',
      streetCode: '440301',
      createTime: '',
      updateTime: '',
      createBy: '',
      updateBy: ''
    },
    {
      id: 5,
      name: '杭州五号仓库',
      code: 'HZ005',
      contact: '钱七',
      tel: '0571-33333333',
      cityCode: '330000',
      districtCode: '330100',
      streetCode: '330101',
      createTime: '',
      updateTime: '',
      createBy: '',
      updateBy: ''
    }
  ];

  // 根据查询条件过滤数据
  let filteredData = mockData;
  if (queryParams.value.name) {
    filteredData = filteredData.filter((item) => item.name.includes(queryParams.value.name));
  }
  if (queryParams.value.code) {
    filteredData = filteredData.filter((item) => item.code.includes(queryParams.value.code));
  }

  // 模拟分页
  const start = (queryParams.value.pageNum - 1) * queryParams.value.pageSize;
  const end = start + queryParams.value.pageSize;
  warehouseList.value = filteredData.slice(start, end);
  total.value = filteredData.length;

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
const handleSelectionChange = (selection: WarehouseInfoVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.visible = true;
  dialog.title = '添加仓库信息';
  formRef.value?.resetFields();
};

/** 编辑按钮操作 */
const handleUpdate = (row?: WarehouseInfoVO) => {
  const rowData = row || warehouseList.value.find((item) => item.id == ids.value[0]);
  if (rowData) {
    dialog.visible = true;
    dialog.title = '修改仓库信息';
    form.value = { ...rowData };
  }
};

/** 提交表单 */
const submitForm = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        // 模拟更新操作
        const index = warehouseList.value.findIndex((item) => item.id === form.value.id);
        if (index !== -1) {
          warehouseList.value[index] = { ...form.value, createTime: '', updateTime: '', createBy: '', updateBy: '' };
        }
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        // 模拟新增操作
        const newId = Math.max(0, ...warehouseList.value.map((item) => Number(item.id))) + 1;
        warehouseList.value.push({
          ...form.value,
          id: newId,
          createTime: '',
          updateTime: '',
          createBy: '',
          updateBy: ''
        });
        total.value++;
        proxy?.$modal.msgSuccess('新增成功');
      }
      dialog.visible = false;
      getList();
    }
  });
};

/** 取消按钮 */
const cancel = () => {
  dialog.visible = false;
  formRef.value?.resetFields();
};

/** 删除按钮操作 */
const handleDelete = (row?: WarehouseInfoVO) => {
  const deleteIds = row ? [row.id] : ids.value;
  proxy?.$modal
    .confirm('是否确认删除仓库信息编号为"' + deleteIds.join(',') + '"的数据项？')
    .then(() => {
      // 模拟删除操作
      warehouseList.value = warehouseList.value.filter((item) => !deleteIds.includes(item.id));
      total.value -= deleteIds.length;
      proxy?.$modal.msgSuccess('删除成功');
      getList();
    })
    .catch(() => {});
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
}
</style>
