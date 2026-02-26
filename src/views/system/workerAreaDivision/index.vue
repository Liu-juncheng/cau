<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="手机号" prop="mobile">
              <el-input v-model="queryParams.mobile" placeholder="请输入手机号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="员工编号" prop="employeeNo">
              <el-input v-model="queryParams.employeeNo" placeholder="请输入员工编号" clearable @keyup.enter="handleQuery" />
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
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- <el-button type="primary" plain @click="handleAdd">新增</el-button> -->
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        style="height: 100vh"
        v-loading="loading"
        border
        :data="workerAreaList"
        @selection-change="handleSelectionChange"
        show-overflow-tooltip
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="员工编号" align="center" prop="employeeNo" />
        <el-table-column label="姓名" align="center" prop="name" />
        <el-table-column label="手机" align="center" prop="mobile" />
        <el-table-column label="身份证" align="center" prop="idCard" />
        <el-table-column label="工种" align="center" prop="">
          <template #default="scope"> 送气工 </template>
        </el-table-column>
        <el-table-column label="所属门店" align="center" prop="shopName" />
        <el-table-column label="配送区域" align="center" prop="deliveryPolygon">
          <template #default="scope">
            {{ formatPolygon(scope.row.deliveryPolygon) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="区域划分" placement="top">
              <el-button link type="primary" @click="handleAreaDivision(scope.row)">区域划分</el-button>
            </el-tooltip>
            <!-- 
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip> -->
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body :fullscreen="isFullScreen && dialog.type === 'division'">
      <el-form ref="workerAreaFormRef" :model="form" :rules="rules" label-width="auto" v-loading="dialog.loading">
        <el-row :gutter="20">
          <el-col :span="8">
            <span>正在区域划分: {{ currentWorker?.name || '' }}</span>
          </el-col>
        </el-row>
        <el-row :gutter="20" align="middle">
          <el-col :span="12">
            <p>所属门店: {{ currentWorker?.shopId || '' }}</p>
          </el-col>
          <el-col :span="12" style="text-align: right">
            <p>
              <el-button @click="handleFullScreen">
                <el-icon><FullScreen /></el-icon>
                <span class="pt-[2px]">{{ isFullScreen ? '非全屏' : '全屏' }}</span>
              </el-button>
            </p>
          </el-col>
        </el-row>

        <el-row :gutter="20" align="middle">
          <el-cascader
            clearable
            placeholder="请选取市区街道"
            popper-class="cascader-popper"
            v-model="form.areaCodes"
            :props="cascaderProps"
            style="width: 100%"
            :options="cascaderOptions"
            filterable
            ref="cascaderRef"
          />
        </el-row>
        <el-row :gutter="20" align="middle" class="mt-[12px]">
          <el-alert
            title="区域划分提示: 鼠标左键点击地图，依次拉取多边形顶点;选取合适区域后，鼠标右键完成区域绘制"
            type="info"
            :closable="false"
            show-icon
          />
        </el-row>
        <el-row :gutter="20" align="middle" class="pt-[16px]">
          <AMap ref="amapRef" />
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WorkerArea" lang="ts">
import { areaTree } from '@/api/infoManage/workOrderManage/index';
import { listWorkerArea, getWorkerArea, addWorkerArea, updateWorkerArea, delWorkerArea } from '@/api/system/workerAreaDivision/index';
import { workerAreaVO, workerAreaQuery, workerAreaForm } from '@/api/system/workerAreaDivision/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workerAreaList = ref<workerAreaVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const isFullScreen = ref(false);
const currentWorker = ref<workerAreaVO | null>(null);

const queryFormRef = ref<ElFormInstance>();
const workerAreaFormRef = ref<ElFormInstance>();
const amapRef = ref<any>(null);

const cascaderOptions = ref(null);
const cascaderProps = reactive({
  expandTrigger: 'hover',
  multiple: true,
  emitPath: false,
  value: 'id',
  label: 'label'
});

const initQueryParams: workerAreaQuery = {
  pageNum: 1,
  pageSize: 30,
  name: '',
  mobile: '',
  employeeNo: ''
};

const initFormData: workerAreaForm = {
  employeeNo: '',
  name: '',
  mobile: '',
  idCard: '',
  entryDate: '',
  shopId: undefined,
  address: '',
  carPlate: '',
  education: '',
  photoUrl: '',
  deliveryPolygon: '',
  areaCodes: [],
  status: 0,
  remark: ''
};

const data = reactive<PageData<workerAreaForm, workerAreaQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    employeeNo: [{ required: true, message: '员工编号不能为空', trigger: 'blur' }],
    name: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
    mobile: [{ required: true, message: '手机号不能为空', trigger: 'blur' }],
    idCard: [{ required: true, message: '身份证号不能为空', trigger: 'blur' }],
    shopId: [{ required: true, message: '所属门店不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  loading: false,
  visible: false,
  type: '',
  title: ''
});

const formatPolygon = (polygonStr) => {
  try {
    const arr = JSON.parse(polygonStr);
    return arr[0].map((p) => p.join(',')).join(' | ');
  } catch (e) {
    return polygonStr;
  }
};

/** 查询工人区域列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listWorkerArea(queryParams.value);
    workerAreaList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取工人区域列表失败:', error);
  } finally {
    loading.value = false;
  }
};

//获取行政区域
async function getCascaderOptions() {
  const res = await areaTree();
  cascaderOptions.value = res.data || [];
  console.log('行政区域-list', cascaderOptions.value);
}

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

/** 新增按钮操作 */
const handleAdd = () => {
  dialog.value.title = '新增区域';
  dialog.value.visible = true;
  dialog.value.type = 'add';
  form.value = { ...initFormData };
};

/** 修改按钮操作 */
const handleUpdate = async (row: workerAreaVO) => {
  dialog.value.title = '编辑区域';
  dialog.value.type = 'edit';
  dialog.value.visible = true;

  try {
    const res = await getWorkerArea(row.id);
    form.value = res.data;
  } catch (error) {
    console.error('获取详细信息失败:', error);
  }
};

/** 删除按钮操作 */
const handleDelete = async (row: workerAreaVO) => {
  try {
    await proxy?.$modal.confirm(`是否确认删除工人"${row.name}"的数据项?`);
    await delWorkerArea(row.id);
    await getList();
    proxy?.$modal.msgSuccess('删除成功');
  } catch (error) {
    console.error('删除失败:', error);
  }
};

/** 提交表单 */
const submitForm = async () => {
  dialog.value.loading = true;
  try {
    // 获取地图组件中的多边形坐标数据
    const polygonsData = amapRef.value?.getPolygonsData?.() || [];

    // 将坐标数据转换为 JSON 字符串
    const deliveryPolygon = polygonsData.length > 0 ? JSON.stringify(polygonsData) : '';

    // 构建提交数据
    const submitData = {
      id: currentWorker.value?.id,
      deliveryPolygon: deliveryPolygon,
      areaCodes: form.value.areaCodes || []
    };
    console.log('submitData-入参--', submitData);

    // 调用更新接口
    await updateWorkerArea(submitData);
    proxy?.$modal.msgSuccess('区域划分保存成功');
    dialog.value.visible = false;
    getList();
  } catch (error) {
    console.error('保存失败:', error);
    proxy?.$modal.msgError('保存失败，请重试');
  } finally {
    dialog.value.loading = false;
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: workerAreaVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

const handleAreaDivision = async (row: workerAreaVO) => {
  currentWorker.value = row;
  dialog.value.title = '区域划分';
  dialog.value.type = 'division';
  dialog.value.visible = true;
  dialog.value.loading = true;
  // 获取工人详情数据
  try {
    const detailRes = await getWorkerArea(row.id);
    const workerDetail = detailRes.data;
    form.value = { ...workerDetail };
    // 对话框打开后，延迟刷新地图以确保容器已渲染
    nextTick(() => {
      setTimeout(() => {
        if (amapRef.value) {
          amapRef.value.refreshMap?.();
          amapRef.value.initMap?.();
          // 先清除地图上的所有区域
          amapRef.value.clearPolygons?.();
          // 如果有配送区域数据，回显到地图上
          if (workerDetail.deliveryPolygon) {
            try {
              const polygonsData = JSON.parse(workerDetail.deliveryPolygon);
              amapRef.value.setPolygonsData?.(polygonsData);
            } catch (error) {
              console.error('解析配送区域数据失败:', error);
            }
          }
          dialog.value.loading = false;
        }
      }, 300);
    });
  } catch (error) {
    console.error('获取工人详情失败:', error);
  }
};

const handleFullScreen = () => {
  isFullScreen.value = !isFullScreen.value;
  // 全屏切换后刷新地图
  nextTick(() => {
    setTimeout(() => {
      if (amapRef.value) {
        amapRef.value.refreshMap?.();
      }
    }, 300);
  });
};

onMounted(async () => {
  await getList();
  await getCascaderOptions();
});
</script>
