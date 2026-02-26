<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="mb-[10px]" v-show="showSearch">
        <el-card shadow="hover">
          <el-form :model="queryParams" ref="queryFormRef">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="国家" prop="countryName">
                  <el-input v-model="queryParams.countryName" placeholder="请输入" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="省/州" prop="provinceName">
                  <el-input v-model="queryParams.provinceName" placeholder="请输入" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="市" prop="cityName">
                  <el-input v-model="queryParams.cityName" placeholder="请输入" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="区域名称" prop="regionName">
                  <el-input v-model="queryParams.regionName" placeholder="请输入" clearable />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="负责人" prop="leaders">
                  <el-input v-model="queryParams.leaderName" placeholder="请输入" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item>
                  <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                  <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="info" plain icon="UserFilled" @click="batchAllocation">批量分配负责人</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="regionList" style="width: 100%" row-key="locationId" show-overflow-tooltip>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="国家" align="center" prop="countryName" />
        <el-table-column label="省/州" align="center" prop="provinceName" />
        <el-table-column label="市" align="center" prop="cityName" />
        <el-table-column label="所属区域" align="center" prop="regionName" />
        <el-table-column label="负责人" align="center" prop="leaders" />
        <el-table-column label="机构数" align="center" prop="orgCount" width="180"> </el-table-column>
        <el-table-column label="备注" align="center" prop="remark" width="180"> </el-table-column>

        <el-table-column width="150" label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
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
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加/修改 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="70%" append-to-body @close="handleDialogClose">
      <el-form ref="tenantFormRef" :model="form" :rules="rules" label-width="auto">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="区域名称" prop="regionName">
              <el-input v-model="form.regionName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="leaderIds">
              <el-select v-model="form.leaderIds" placeholder="请选择" clearable style="width: 100%" filterable>
                <el-option v-for="item in leaderList" :key="item.userId" :label="item.userName" :value="item.userId" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" style="height: 40px; margin-bottom: 8px">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入备注" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="排序" prop="sortNo">
              <el-input v-model="form.sortNo" placeholder="请输入" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <TransfCascader
          ref="cascader"
          :boxTitle="title"
          :boxOperation="operation"
          :boxOperationSelect="operationSelect"
          :selectedData="selectedData"
          :filterable="true"
          filter-placeholder="请输入内容"
          :areaEditData="areaEditData"
          @onChange="onChangeData"
        />
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批量分配负责人 -->
    <el-dialog :title="allocationDialog.title" v-model="allocationDialog.visible" width="60%" append-to-body @close="handleDialogClose">
      <el-form ref="allocationFormRef" :model="allocationDialog.form" :rules="allocationDialog.rules" label-width="auto">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="国家" prop="countryName">
              <el-input v-model="allocationDialog.form.countryName" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="省/州" prop="provinceName">
              <el-input v-model="allocationDialog.form.provinceName" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="市" prop="cityName">
              <el-input v-model="allocationDialog.form.cityName" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="区域名称" prop="regionName">
              <el-input v-model="allocationDialog.form.regionName" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item>
              <el-button type="primary" icon="Search" @click="allocationQuery">搜索</el-button>
              <el-button icon="Refresh" @click="allocationRest">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-transfer
              v-model="allocationDialog.form.regionIds"
              class="allocation-transfer"
              ref="transferRef"
              :data="notAssignedRegionList"
              :titles="['待分配区域', '选中区域']"
            />
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col>
            <el-form-item label="负责人" prop="userId">
              <el-select v-model="allocationDialog.form.userId" placeholder="请选择" clearable style="width: 100%" filterable>
                <el-option v-for="item in leaderList" :key="item.userId" :label="item.userName" :value="item.userId" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="allocationSubmitForm">确 定</el-button>
          <el-button @click="allocationFormCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Tenant" lang="ts">
import { geogOV, geogForm, regionQuery, regionForm, regionVO, RegionAllocationQuery, RegionAllocationForm } from '@/api/regionalism/types';
import { UserVO } from '@/api/system/user/types';
import { getRegionList, addRegion, updateRegion, deleteRegion, getRegionDetail, getRegionOnlyList, regionBatchAdd } from '@/api/regionalism';
import TransfCascader from '@/components/TransfCascader/index.vue';
import { listUser } from '@/api/system/user';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import cache from '@/plugins/cache';

const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);

const regionList = ref<regionVO[]>([]);
const notAssignedRegionList = ref<regionVO[]>([]);

const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const tenantFormRef = ref<ElFormInstance>();
const allocationFormRef = ref<ElFormInstance>();
const transferRef = ref(null);
const areaEditData = ref([]);

const leaderList = ref<UserVO[]>([]);

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const allocationDialog = reactive<DialogConfig<RegionAllocationForm>>({
  visible: false,
  title: '批量分配负责人',
  form: {
    countryName: '',
    provinceName: '',
    cityName: '',
    regionName: '',
    regionIds: [],
    userId: '',
    hasLeader: false
  },
  rules: {
    userId: [{ required: true, message: '请选择负责人', trigger: 'blur' }]
  }
});

const initFormData: regionForm = {
  regionName: '',
  leaderIds: [],
  locationIds: [],
  sortNo: null,
  remark: ''
};

const data = reactive<PageData<regionForm, regionQuery>>({
  form: { ...initFormData },
  queryParams: {
    countryName: '',
    provinceName: '',
    cityName: '',
    regionName: '',
    leaderId: [],
    leaderName: '',
    remark: '',
    locationIds: [],
    pageNum: 1,
    pageSize: 30
  },
  rules: {
    regionName: [{ required: true, message: '请输入区域', trigger: 'blur' }],
    leaderIds: [{ required: true, message: '负责人', trigger: 'blur' }]
  }
});
const { queryParams, form, rules } = toRefs(data);

const title = ref(['国家', '省/州', '城市', '选中地域']);
const operation = ref(['新增国家', '新增省份/州', '新增城市', '移除选择地域']);
const operationSelect = ref(['添加选中国家', '添加选中省份/州', '添加选中城市']);
const selectedData = ref([]);
// ref 子组件
const cascader = ref(null);

// 事件
function onChangeData(val: any) {
  console.log('监听数据改变-=-----表单最终获取到的数据', val);
  //将获取到的地域数据,传递给表单
  form.value.locationIds = val && val.map((item) => item.id);
}

const getList = async () => {
  loading.value = true;
  const res = await getRegionList(queryParams.value);
  regionList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const getUserList = async () => {
  const res = await listUser({} as any);
  console.log('用户列表返回==', res);
  leaderList.value = res.rows || [];
};

// 取消按钮
const cancel = () => {
  reset();
  dialog.visible = false;
};

// 表单重置
const reset = () => {
  form.value = { ...initFormData };
  tenantFormRef.value?.resetFields();
  areaEditData.value = [];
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

/** 新增按钮操作 */
const handleAdd = async () => {
  reset();
  dialog.visible = true;
  dialog.title = '新增区域';
  areaEditData.value = [];
};

const regionOnlyList = async () => {
  const res = await getRegionOnlyList(allocationDialog.form);
  console.log('区域未分配-原始数据', res);
  notAssignedRegionList.value = (res.data || []).map((item: regionVO) => ({
    key: item.id,
    label: item.regionName
  }));
  console.log('区域未分配-格式化', notAssignedRegionList.value);
};

const allocationQuery = async () => {
  await regionOnlyList();
};

const allocationRest = async () => {
  buttonLoading.value = false;
  allocationDialog.form.countryName = '';
  allocationDialog.form.provinceName = '';
  allocationDialog.form.cityName = '';
  allocationDialog.form.regionName = '';
  allocationDialog.form.regionIds = [];
  allocationDialog.form.userId = '';
  allocationFormRef.value && allocationFormRef.value.resetFields();
  await regionOnlyList();
};

const batchAllocation = async () => {
  allocationRest();
  allocationDialog.visible = true;
};

const allocationSubmitForm = () => {
  if (!allocationDialog.form.regionIds.length) {
    proxy?.$modal.msgError('请选择待分配的区域！');
    return;
  }
  allocationFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      console.log('form.value-=----分配表单', allocationDialog.form);
      const params = {
        regionIds: allocationDialog.form.regionIds,
        userId: allocationDialog.form.userId
      };
      await regionBatchAdd(params).finally(() => {
        buttonLoading.value = false;
      });
      buttonLoading.value = false;
      allocationDialog.visible = false;
      proxy?.$modal.msgSuccess('批量分配成功!');
    }
  });
};

const allocationFormCancel = () => {
  allocationDialog.visible = false;
};

/** 修改按钮操作 */
const handleUpdate = async (row?: regionVO) => {
  reset();
  const res = await getRegionDetail(row.id);
  console.log('详情数据', res.data);
  // 把地域数据传过去,数据回显
  areaEditData.value = res.data.locationIds;
  form.value = {
    ...res.data,
    leaderIds: res.data.leaderIds?.[0] || ''
  };

  dialog.visible = true;
  dialog.title = '修改区域';
};

const handleDialogClose = () => {
  cache.local.remove('countryList');
  cache.local.remove('provList');
  cache.local.remove('cityList');
  // 清空搜索内容和选择状态
  if (cascader.value) {
    cascader.value.clearAllSearchContent && cascader.value.clearAllSearchContent();
  }
};

/** 提交按钮 */
const submitForm = () => {
  tenantFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      console.log('form.value-=----区域表单提交', form.value);
      const params: regionForm = {
        ...form.value,
        leaderIds: form.value.leaderIds ? [form.value.leaderIds as any] : []
      };
      if (form.value?.id) {
        await proxy?.$modal
          .confirm('保存对区域的修改不会影响当前已存在的机构，将在下次新增或编辑机构时生效（如根据负责人及地区重新分配机构），是否确认修改?')
          .finally(() => (buttonLoading.value = false));
        await updateRegion(params).finally(() => (buttonLoading.value = false));
      } else {
        console.log('新增的参数----==-', params);
        await addRegion(params).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: regionVO) => {
  await proxy?.$modal.confirm('是否确认删除该区域?');
  loading.value = true;
  await deleteRegion(row.id, row.locationId).finally(() => (loading.value = false));
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

onMounted(async () => {
  getList();
  await getUserList();
});
</script>

<style scoped lang="scss">
:deep(.allocation-transfer) {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  .el-transfer {
    width: 100%;
  }
  .el-transfer-panel {
    flex: 1;
  }
}
</style>
