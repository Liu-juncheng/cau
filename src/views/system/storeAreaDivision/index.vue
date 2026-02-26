<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="名称" prop="shopName">
              <el-input v-model="queryParams.shopName" placeholder="请输入名称" clearable @keyup.enter="handleQuery" />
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
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table style="height: 100vh" v-loading="loading" border :data="storeAreaList" @selection-change="handleSelectionChange">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="名称" align="center" prop="shopName" />
        <el-table-column label="简称" align="center" prop="shopShortName" />
        <el-table-column label="地址" align="center" prop="address" />
        <el-table-column label="电话" align="center" prop="phone" />
        <el-table-column label="类型" align="center" prop="type">
          <template #default="scope">
            <span>{{ getTypeLabel(scope.row.type) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="区域划分" placement="top">
              <el-button link type="primary" @click="handleOperation(scope.row)">区域划分</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body :fullscreen="isFullScreen && dialog.type === 'division'">
      <el-form ref="workerAreaFormRef" :model="form" :rules="rules" label-width="auto" v-loading="dialog.loading">
        <el-row :gutter="20" justify="space-between" align="middle">
          <el-col :span="8">
            <span>正在区域划分: {{ currentStore?.shopName || '' }}</span>
          </el-col>
          <el-col :span="12" style="text-align: right">
            <el-button @click="handleFullScreen">
              <el-icon><FullScreen /></el-icon>
              <span class="pt-[2px]">{{ isFullScreen ? '非全屏' : '全屏' }}</span>
            </el-button>
          </el-col>
        </el-row>

        <el-row :gutter="20" align="middle" class="m-[8px]">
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
        <el-row :gutter="20" align="middle">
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

<script setup lang="ts">
import { areaTree } from '@/api/infoManage/workOrderManage/index';
import { listStoreArea, getStoreArea, updateStoreArea, delStoreArea } from '@/api/system/storeAreaDivision/index';
import { storeAreaVO, storeAreaQuery, storeAreaForm } from '@/api/system/storeAreaDivision/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const storeAreaList = ref<storeAreaVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const isFullScreen = ref(false);
const currentStore = ref<storeAreaVO | null>(null);

const queryFormRef = ref<ElFormInstance>();
const storeAreaFormRef = ref<ElFormInstance>();
const amapRef = ref<any>(null);

const cascaderOptions = ref(null);
const cascaderProps = reactive({
  expandTrigger: 'hover',
  multiple: true,
  emitPath: false,
  value: 'id',
  label: 'label'
});

// 类型选项
const typeOptions = ref<any[]>([
  { value: 1, label: '政府' },
  { value: 2, label: '公司' },
  { value: 3, label: '供应站' }
]);

// 获取类型标签
const getTypeLabel = (type: number | undefined) => {
  const option = typeOptions.value.find((item) => item.value === type);
  return option ? option.label : '';
};

const initQueryParams: storeAreaQuery = {
  pageNum: 1,
  pageSize: 30,
  shopName: ''
};

const initFormData: storeAreaForm = {
  id: undefined,
  shopName: '',
  deliveryPolygon: '',
  areaCodes: [],
  shopShortName: '',
  address: '',
  phone: '',
  type: undefined
};

const data = reactive<PageData<storeAreaForm, storeAreaQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    shopName: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
    shopShortName: [{ required: true, message: '简称不能为空', trigger: 'blur' }],
    address: [{ required: true, message: '地址不能为空', trigger: 'blur' }],
    phone: [{ required: true, message: '电话不能为空', trigger: 'blur' }],
    type: [{ required: true, message: '类型不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref({
  loading: false,
  visible: false,
  type: '',
  title: ''
});

/** 查询门店区域列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listStoreArea(queryParams.value);
    storeAreaList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('获取门店区域列表失败:', error);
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
  handleQuery();
};

/** 提交表单 */
const submitForm = async () => {
  dialog.value.loading = true;
  try {
    // 获取地图组件中的多边形坐标数据
    const polygonsData = amapRef.value?.getPolygonsData?.() || [];

    // 将坐标数据转换为 JSON 字符串
    const coveragePolygon = polygonsData.length > 0 ? JSON.stringify(polygonsData) : '';

    // 构建提交数据
    const submitData = {
      ...form.value,
      id: currentStore.value?.id,
      coveragePolygon: coveragePolygon
    };

    // 调用更新接口
    await updateStoreArea(submitData);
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
const handleSelectionChange = (selection: storeAreaVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

const handleOperation = async (row: storeAreaVO) => {
  currentStore.value = row;
  dialog.value.title = '区域划分';
  dialog.value.type = 'division';
  dialog.value.visible = true;
  dialog.value.loading = true;
  // 获取门店详情数据
  try {
    const detailRes = await getStoreArea(row.id!);
    const storeDetail = detailRes.data;
    form.value = { ...storeDetail };

    // 对话框打开后，延迟刷新地图以确保容器已渲染
    nextTick(() => {
      setTimeout(() => {
        if (amapRef.value) {
          amapRef.value.refreshMap?.();
          amapRef.value.initMap?.();

          // 先清除地图上的所有区域
          amapRef.value.clearPolygons?.();

          // 如果有覆盖范围数据，回显到地图上
          if (storeDetail.coveragePolygon) {
            try {
              const polygonsData = JSON.parse(storeDetail.coveragePolygon);
              amapRef.value.setPolygonsData?.(polygonsData);
            } catch (error) {
              console.error('解析覆盖范围数据失败:', error);
            }
          }
          dialog.value.loading = false;
        }
      }, 300);
    });
  } catch (error) {
    console.error('获取门店详情失败:', error);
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

const filterType = (tree = []) => {
  return tree
    .filter((item) => item.type !== 6)
    .map((item) => {
      if (item.children && item.children.length) {
        item.children = filterType(item.children);
      }
      return item;
    });
};

//获取行政区域
const getCascaderOptions = async () => {
  const res = await areaTree();
  cascaderOptions.value = filterType(res.data || []);
  console.log('行政区域-list', cascaderOptions.value);
};

onMounted(async () => {
  await getList();
  await getCascaderOptions();
});
</script>
