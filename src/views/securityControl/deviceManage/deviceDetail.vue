<template>
  <div class="container-view">
    <div class="head">
      <div class="head-title">设备详情</div>
      <div class="head-operate">
        <el-button @click="handleClose">关 闭</el-button>
      </div>
    </div>
    <div class="body" v-loading="loading">
      <div class="body-head">
        <div class="head-name">
          {{ form.name }}
        </div>
        <div class="head-code">{{ form.deviceCode }}</div>
      </div>
      <el-tabs v-model="activeTab" class="demo-tabs">
        <el-tab-pane label="详情" name="detail">
          <el-form :model="form" label-width="100px" disabled>
            <SplitTitle title="基本信息" class="mb-[16px]" :fontBold="false" />
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="设备名称">
                  <el-input v-model="form.name" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="设备编码">
                  <el-input v-model="form.deviceCode" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="设备类型">
                  <el-input v-model="form.deviceTypeName" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="分组">
                  <el-input v-model="form.groupName" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="绑定部门">
                  <el-input v-model="form.deptName" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="绑定人员">
                  <el-input v-model="form.courierName" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="在线状态">
                  <el-tag v-if="form.onlineState === '1'" type="success">在线</el-tag>
                  <el-tag v-else-if="form.onlineState === '0'" type="info">离线</el-tag>
                  <span v-else>--</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="启用状态">
                  <el-switch v-model="form.enable" :active-value="1" :inactive-value="0" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="备注">
                  <el-input v-model="form.remark" type="textarea" :rows="2" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="数据" name="data">
          <el-table :data="dataList" border v-loading="dataLoading" height="400">
            <el-table-column label="序号" type="index" width="60" align="center" />
            <el-table-column label="记录时间" prop="recordTime" align="center" />
            <el-table-column label="数据1" prop="data1" align="center" />
            <el-table-column label="数据2" prop="data2" align="center" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="告警规则" name="alarmRule">
          <div class="mb-[12px]">
            <el-form :inline="true" :model="alarmRuleQuery">
              <el-form-item label="规则名称">
                <el-input v-model="alarmRuleQuery.name" placeholder="请输入规则名称" clearable />
              </el-form-item>
              <el-form-item label="数据项">
                <el-select v-model="alarmRuleQuery.itemType" placeholder="请选择" clearable filterable>
                  <el-option v-for="item in deviceItemOptions" :key="item.id" :label="item.name" :value="item.itemType || item.name" />
                </el-select>
              </el-form-item>
              <el-form-item label="报警类型">
                <el-select v-model="alarmRuleQuery.alarmType" placeholder="请选择" clearable>
                  <el-option label="跨上限报警" value="1" />
                  <el-option label="跨下限报警" value="2" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="loadAlarmRules">搜索</el-button>
                <el-button icon="Refresh" @click="resetAlarmRuleQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <div class="mb-[12px]">
              <el-button type="primary" icon="Plus" @click="handleAddRule">新增</el-button>
            </div>
            <el-table :data="alarmRuleList" v-loading="alarmRuleLoading" border>
              <el-table-column label="序号" type="index" width="60" align="center" />
              <el-table-column label="规则名称" prop="name" align="center" />
              <el-table-column label="数据项" prop="itemType" align="center" />
              <el-table-column label="报警类型" prop="alarmType" align="center">
                <template #default="{ row }">
                  <span v-if="row.alarmType === '1'">跨上限报警</span>
                  <span v-else-if="row.alarmType === '2'">跨下限报警</span>
                </template>
              </el-table-column>
              <el-table-column label="基准值" prop="baseVal" align="center" />
              <el-table-column label="重复推送间隔(秒)" prop="repeatTime" align="center" width="140" />
              <el-table-column label="通知人员" prop="handlerNames" align="center" />
              <el-table-column label="更新时间" prop="updateTime" align="center" />
              <el-table-column label="启用状态" prop="enable" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.enable" :active-value="1" :inactive-value="0" disabled />
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="150" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleEditRule(row)">编辑</el-button>
                  <el-button link type="primary" @click="handleDelRule(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="mt-4 flex justify-end">
              <pagination
                v-show="alarmRuleTotal > 0"
                :total="alarmRuleTotal"
                v-model:page="alarmRuleQuery.pageNum"
                v-model:limit="alarmRuleQuery.pageSize"
                @pagination="loadAlarmRules"
              />
            </div>
          </div>

          <el-dialog :title="alarmRuleDialog.title" v-model="alarmRuleDialog.visible" width="40%" append-to-body>
            <el-form ref="alarmRuleFormRef" :model="alarmRuleForm" :rules="alarmRuleRules" label-width="auto" label-position="top">
              <el-row :gutter="20">
                <!-- 第一行 -->
                <el-col :span="12">
                  <el-form-item label="规则名称" prop="name">
                    <el-input v-model="alarmRuleForm.name" placeholder="请输入规则名称" />
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="数据项" prop="itemType">
                    <el-select v-model="alarmRuleForm.itemType" placeholder="请选择" filterable class="w-full">
                      <el-option v-for="item in deviceItemOptions" :key="item.id" :label="item.name" :value="item.itemType || item.name" />
                    </el-select>
                  </el-form-item>
                </el-col>

                <!-- 第二行 -->
                <el-col :span="12">
                  <el-form-item label="报警类型" prop="alarmType">
                    <el-select v-model="alarmRuleForm.alarmType" placeholder="请选择" class="w-full">
                      <el-option label="跨上限报警" value="1" />
                      <el-option label="跨下限报警" value="2" />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="基准值" prop="baseVal">
                    <el-input v-model="alarmRuleForm.baseVal" placeholder="请输入基准值" />
                  </el-form-item>
                </el-col>

                <!-- 第三行 -->
                <el-col :span="12">
                  <el-form-item label="重复推送间隔" prop="repeatTime">
                    <el-input-number v-model="alarmRuleForm.repeatTime" :min="1" placeholder="秒" class="w-full" />
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="通知人员" prop="handlerId">
                    <el-select v-model="alarmRuleForm.handlerId" placeholder="请选择" filterable multiple class="w-full">
                      <el-option v-for="user in userOptions" :key="user.userId" :label="user.nickName" :value="user.userId" />
                    </el-select>
                  </el-form-item>
                </el-col>

                <!-- 备注：独占一行 -->
                <el-col :span="24">
                  <el-form-item label="备注" prop="remark">
                    <el-input v-model="alarmRuleForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>

            <template #footer>
              <div class="dialog-footer">
                <el-button type="primary" @click="submitRuleForm">确 定</el-button>
                <el-button @click="alarmRuleDialog.visible = false">取 消</el-button>
              </div>
            </template>
          </el-dialog>
        </el-tab-pane>

        <el-tab-pane label="告警记录" name="alarmRecord">
          <div class="mb-[12px]">
            <el-form :inline="true" :model="alarmRecordQuery">
              <el-form-item label="时间范围">
                <el-date-picker
                  v-model="dateRange"
                  type="datetimerange"
                  range-separator="-"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
              <el-form-item label="告警类型">
                <el-input v-model="alarmRecordQuery.configName" placeholder="请输入" clearable />
              </el-form-item>
              <el-form-item label="状态">
                <el-select v-model="alarmRecordQuery.handlingStatus" placeholder="请选择" clearable>
                  <el-option label="待处理" value="0" />
                  <el-option label="已处理" value="1" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="loadAlarmRecords">搜索</el-button>
                <el-button icon="Refresh" @click="resetAlarmRecordQuery">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table :data="alarmRecordList" v-loading="alarmRecordLoading" border>
              <el-table-column label="序号" type="index" width="60" align="center" />
              <el-table-column label="告警时间" prop="alarmTime" align="center" />
              <el-table-column label="告警类型" prop="configName" align="center" />
              <el-table-column label="告警内容" prop="content" align="center" show-overflow-tooltip />
              <el-table-column label="状态" prop="handlingStatus" align="center">
                <template #default="{ row }">
                  <el-tag v-if="row.handlingStatus === '0'" type="danger">待处理</el-tag>
                  <el-tag v-else-if="row.handlingStatus === '1'" type="success">已处理</el-tag>
                  <span v-else>--</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="150" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleHandleRecord(row)" v-if="row.handlingStatus === '0'">处理</el-button>
                  <el-button link type="primary" @click="handleViewRecord(row)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="mt-4 flex justify-end">
              <pagination
                v-show="alarmRecordTotal > 0"
                :total="alarmRecordTotal"
                v-model:page="alarmRecordQuery.pageNum"
                v-model:limit="alarmRecordQuery.pageSize"
                @pagination="loadAlarmRecords"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!-- 处理/查看 弹窗 -->
    <el-dialog :title="alarmProcessDialog.title" v-model="alarmProcessDialog.visible" width="40%" append-to-body>
      <SplitTitle title="告警信息" class="mb-[16px]" :fontBold="false" />
      <el-descriptions :column="1" border>
        <el-descriptions-item label="告警时间">{{ alarmProcessForm.alarmTime }}</el-descriptions-item>
        <el-descriptions-item label="告警设备">{{ alarmProcessForm.deviceName }}</el-descriptions-item>
        <el-descriptions-item label="告警编码">{{ alarmProcessForm.alarmCode }}</el-descriptions-item>
        <el-descriptions-item label="告警类型">{{ alarmProcessForm.configName }}</el-descriptions-item>
        <el-descriptions-item label="告警内容" min-width="86px">{{ form.content }}</el-descriptions-item>
      </el-descriptions>

      <div class="mt-[20px]">
        <SplitTitle title="告警处理" class="mb-[16px]" :fontBold="false" />
        <div class="mb-[8px]">处理描述：</div>
        <el-input
          v-if="alarmProcessDialog.type === 'edit'"
          v-model="alarmProcessForm.handlingDescription"
          type="textarea"
          :rows="4"
          placeholder="请输入处理描述"
        />
        <div v-else class="p-[10px] h-[80px] bg-[#f5f7fa] rounded border border-[#dcdfe6] whitespace-pre-wrap">
          {{ alarmProcessForm.handlingDescription }}
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="alarmProcessDialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitAlarmProcessForm" v-if="alarmProcessDialog.type === 'edit'">确 认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch, getCurrentInstance, ComponentInternalInstance } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getDevice, getDeviceItemTypes, listDeviceItem } from '@/api/securityControl/deviceManage/index';
import { SysDeviceVO } from '@/api/securityControl/deviceManage/types';
import { listAlarmConfig, addAlarmConfig, updateAlarmConfig, delAlarmConfig, getAlarmConfig } from '@/api/securityControl/alarmConfig/index';
import { SysAlarmConfigForm, SysAlarmConfigQuery, SysAlarmConfigVO } from '@/api/securityControl/alarmConfig/types';
import { listAlarmRecord, updateAlarmRecord, getAlarmRecord } from '@/api/securityControl/alarmRecord/index';
import { SysAlarmRecordQuery, SysAlarmRecordVO, SysAlarmRecordForm } from '@/api/securityControl/alarmRecord/types';
import { listUserByRole } from '@/api/system/user/index';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const activeTab = ref('detail');
const form = ref<SysDeviceVO>({} as SysDeviceVO);

const dataList = ref([]);
const dataLoading = ref(false);

const alarmRuleLoading = ref(false);
const alarmRuleList = ref<SysAlarmConfigVO[]>([]);
const alarmRuleTotal = ref(0);
const alarmRuleQuery = ref<SysAlarmConfigQuery>({
  pageNum: 1,
  pageSize: 10,
  name: '',
  alarmType: undefined,
  deviceId: undefined,
  itemType: undefined
});
const alarmRuleDialog = reactive({ visible: false, title: '' });
const alarmRuleForm = ref<SysAlarmConfigForm>({} as SysAlarmConfigForm);
const alarmRuleFormRef = ref();
const deviceItemOptions = ref<any[]>([]);
const userOptions = ref<any[]>([]);

const alarmRuleRules = {
  name: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
  itemType: [{ required: true, message: '数据项不能为空', trigger: 'change' }],
  alarmType: [{ required: true, message: '报警类型不能为空', trigger: 'change' }],
  baseVal: [{ required: true, message: '基准值不能为空', trigger: 'blur' }],
  repeatTime: [{ required: true, message: '重复推送间隔不能为空', trigger: 'blur' }],
  handlerId: [{ required: true, message: '通知人员不能为空', trigger: 'change' }],
  enable: [{ required: true, message: '启用状态不能为空', trigger: 'change' }]
};

const alarmRecordLoading = ref(false);
const alarmRecordList = ref<SysAlarmRecordVO[]>([]);
const alarmRecordTotal = ref(0);
const alarmRecordQuery = ref<SysAlarmRecordQuery>({ pageNum: 1, pageSize: 30, deviceId: undefined, handlingStatus: undefined, configId: undefined });
const dateRange = ref([]);

const loadData = async () => {
  if (!form.value.id) return;
  dataLoading.value = true;
  try {
    const res = await getDeviceItemTypes(form.value.id);
    dataList.value = res.data || [];
  } finally {
    dataLoading.value = false;
  }
};

const loadAlarmRules = async () => {
  if (!form.value.id) return;
  alarmRuleLoading.value = true;
  try {
    const res = await listAlarmConfig(alarmRuleQuery.value);
    alarmRuleList.value = res.data.records || [];
    alarmRuleTotal.value = res.data.total || 0;
  } finally {
    alarmRuleLoading.value = false;
  }
};

const loadDeviceItems = async () => {
  const res = await listDeviceItem({ pageNum: 1, pageSize: 9999 });
  console.log('数据项res', res);
  deviceItemOptions.value = res.rows || res.data.records || [];
};

const loadUsers = async () => {
  const res = await listUserByRole({ excludeRoleIds: 6 });
  userOptions.value = res.rows || [];
};

const handleAddRule = () => {
  alarmRuleDialog.visible = true;
  alarmRuleDialog.title = '新增告警规则';
  alarmRuleForm.value = {
    deviceId: form.value.id!,
    enable: 1,
    name: '',
    itemType: '',
    alarmType: '',
    baseVal: '',
    repeatTime: 0,
    handlerId: []
  };
  if (alarmRuleFormRef.value) alarmRuleFormRef.value.resetFields();
};

const handleEditRule = async (row: SysAlarmConfigVO) => {
  alarmRuleDialog.visible = true;
  alarmRuleDialog.title = '编辑告警规则';
  const res = await getAlarmConfig(row.id!);
  alarmRuleForm.value = res.data;

  if (typeof alarmRuleForm.value.handlerId === 'string' && alarmRuleForm.value.handlerId) {
    const str = alarmRuleForm.value.handlerId as string;
    if (str.includes(',')) {
      alarmRuleForm.value.handlerId = str.split(',').map(Number);
    } else {
      alarmRuleForm.value.handlerId = [Number(str)];
    }
  }
};

const handleDelRule = async (row: SysAlarmConfigVO) => {
  await proxy?.$modal.confirm(`确认删除规则"${row.name}"?`);
  await delAlarmConfig(row.id!);
  proxy?.$modal.msgSuccess('删除成功');
  loadAlarmRules();
};

const submitRuleForm = () => {
  alarmRuleFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const data = { ...alarmRuleForm.value };
      if (Array.isArray(data.handlerId)) {
        data.handlerId = data.handlerId.join(',');
      }
      if (data.id) {
        await updateAlarmConfig(data);
        proxy?.$modal.msgSuccess('修改成功');
      } else {
        await addAlarmConfig(data);
        proxy?.$modal.msgSuccess('新增成功');
      }
      alarmRuleDialog.visible = false;
      loadAlarmRules();
    }
  });
};

const resetAlarmRuleQuery = () => {
  alarmRuleQuery.value = { pageNum: 1, pageSize: 10, name: '', alarmType: undefined, deviceId: '', itemType: undefined };
  loadAlarmRules();
};
const loadAlarmRecords = async () => {
  if (!form.value.id) return;

  alarmRecordLoading.value = true;

  if (dateRange.value && dateRange.value.length === 2) {
    alarmRecordQuery.value.beginAlarmTime = dateRange.value[0];
    alarmRecordQuery.value.endAlarmTime = dateRange.value[1];
  } else {
    alarmRecordQuery.value.beginAlarmTime = undefined;
    alarmRecordQuery.value.endAlarmTime = undefined;
  }

  try {
    const res = await listAlarmRecord(alarmRecordQuery.value);
    alarmRecordList.value = res.data.records || [];
    alarmRecordTotal.value = res.data.total || 0;
  } catch (error) {
    console.error('加载报警记录失败', error);
  } finally {
    alarmRecordLoading.value = false;
  }
};

const alarmProcessDialog = ref({
  visible: false,
  title: '',
  type: '' // edit | view
});

interface AlarmRecordDetail extends SysAlarmRecordVO {
  handlingDescription?: string;
}

const alarmProcessForm = ref<AlarmRecordDetail>({
  id: '',
  alarmTime: '',
  deviceName: '',
  alarmCode: '',
  configName: '',
  content: '',
  handlingStatus: '',
  handlingDescription: ''
});

const resetAlarmProcessForm = () => {
  alarmProcessForm.value = {
    id: '',
    alarmTime: '',
    deviceName: '',
    alarmCode: '',
    configName: '',
    content: '',
    handlingStatus: '',
    handlingDescription: ''
  };
};

const handleHandleRecord = async (row: SysAlarmRecordVO) => {
  resetAlarmProcessForm();
  const res = await getAlarmRecord(row.id);
  Object.assign(alarmProcessForm.value, res.data);
  alarmProcessDialog.value = {
    visible: true,
    title: '处理告警',
    type: 'edit'
  };
};

const handleViewRecord = async (row: SysAlarmRecordVO) => {
  resetAlarmProcessForm();
  const res = await getAlarmRecord(row.id);
  Object.assign(alarmProcessForm.value, res.data);
  alarmProcessDialog.value = {
    visible: true,
    title: '查看告警',
    type: 'view'
  };
};

const submitAlarmProcessForm = async () => {
  if (!alarmProcessForm.value.handlingDescription) {
    proxy?.$modal.msgWarning('请输入处理描述');
    return;
  }
  const data: SysAlarmRecordForm = {
    id: alarmProcessForm.value.id,
    handlingStatus: '1',
    handlingDescription: alarmProcessForm.value.handlingDescription
  };

  await updateAlarmRecord(data);
  proxy?.$modal.msgSuccess('处理成功');
  alarmProcessDialog.value.visible = false;
  loadAlarmRecords();
};

const resetAlarmRecordQuery = () => {
  alarmRecordQuery.value = { pageNum: 1, pageSize: 10, deviceId: form.value.id, handlingStatus: undefined, configId: undefined };
  dateRange.value = [];
  loadAlarmRecords();
};

const init = async () => {
  const id = route.params.id;
  if (id) {
    loading.value = true;
    try {
      const res = await getDevice(id as string);
      console.log('初始化详情', res.data);
      form.value = res.data;
      alarmRuleQuery.value.deviceId = id as string;
      alarmRecordQuery.value.deviceId = id as string;
    } finally {
      loading.value = false;
    }
  }
};

const handleClose = () => {
  router.back();
};

onMounted(() => {
  init();
});

watch(activeTab, (val) => {
  if (val === 'data') {
    loadData();
  } else if (val === 'alarmRule') {
    loadAlarmRules();
    if (deviceItemOptions.value.length === 0) loadDeviceItems();
    if (userOptions.value.length === 0) loadUsers();
  } else if (val === 'alarmRecord') {
    loadAlarmRecords();
  }
});

watch(
  () => route.params.id,
  (newId) => {
    if (newId && route.name === 'DeviceDetail') {
      init();
    }
  }
);
</script>

<style lang="scss" scoped>
.container-view {
  box-sizing: border-box;
  background: #f1f3f5;
  height: 100%;
  width: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding: 16px;
    margin-bottom: 16px;
    border-radius: 4px;
    .head-title {
      font-size: 18px;
    }
  }
  .body {
    height: 100vh;
    background: #fff;
    padding: 16px;
    border-radius: 4px;
    overflow-y: auto;
    .body-head {
      display: flex;
      align-items: baseline;
      padding-bottom: 16px;
      .head-name {
        font-size: 18px;
        border-bottom: 1px solid #e5e7eb;
      }
      .head-code {
        padding-left: 12px;
        font-size: 14px;
        color: #aaaaaa;
      }
    }
  }
}
</style>
