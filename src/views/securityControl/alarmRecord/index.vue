<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="告警时间" prop="alarmTimeRange">
              <el-date-picker
                v-model="queryParams.alarmTimeRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 360px"
              />
            </el-form-item>
            <el-form-item label="告警设备" prop="deviceName">
              <el-input v-model="queryParams.deviceName" placeholder="请输入设备名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="告警类型" prop="configName">
              <el-input v-model="queryParams.configName" placeholder="请输入告警类型" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="告警内容" prop="content">
              <el-input v-model="queryParams.content" placeholder="请输入告警内容" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="handlingStatus">
              <el-select v-model="queryParams.handlingStatus" placeholder="请选择状态" clearable style="width: 150px">
                <el-option label="待处理" value="0" />
                <el-option label="已处理" value="1" />
                <el-option label="已关闭" value="2" />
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

    <el-card shadow="never">
      <el-table v-loading="loading" :data="alarmList" border style="width: 100%; height: 100vh">
        <el-table-column label="告警时间" align="center" prop="alarmTime" width="180" />
        <el-table-column label="设备名称" align="center" prop="deviceName" :show-overflow-tooltip="true" />
        <el-table-column label="告警编码" align="center" prop="alarmCode" />
        <el-table-column label="告警类型" align="center" prop="configName" />
        <el-table-column label="告警内容" align="center" prop="content" :show-overflow-tooltip="true" />
        <el-table-column label="状态" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.handlingStatus === '0'" type="warning">待处理</el-tag>
            <el-tag v-else-if="scope.row.handlingStatus === '1'" type="success">已处理</el-tag>
            <el-tag v-else type="info">已关闭</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button v-if="scope.row.handlingStatus === '0'" link type="primary" @click="handleProcess(scope.row)">处理</el-button>
            <el-button link type="primary" @click="handleView(scope.row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 处理/查看 弹窗 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="40%" append-to-body>
      <SplitTitle title="告警信息" class="mb-[16px]" :fontBold="false" />
      <el-descriptions :column="1" border>
        <el-descriptions-item label="告警时间">{{ form.alarmTime }}</el-descriptions-item>
        <el-descriptions-item label="告警设备">{{ form.deviceName }}</el-descriptions-item>
        <el-descriptions-item label="告警编码">{{ form.alarmCode }}</el-descriptions-item>
        <el-descriptions-item label="告警类型">{{ form.configName }}</el-descriptions-item>
        <el-descriptions-item label="告警内容" min-width="86px">{{ form.content }}</el-descriptions-item>
      </el-descriptions>

      <div class="mt-[20px]">
        <SplitTitle title="告警处理" class="mb-[16px]" :fontBold="false" />
        <div class="mb-[8px]">处理描述：</div>
        <el-input v-if="dialog.type === 'edit'" v-model="form.handlingDescription" type="textarea" :rows="4" placeholder="请输入处理描述" />
        <div v-else class="p-[10px] h-[80px] bg-[#f5f7fa] rounded border border-[#dcdfe6] whitespace-pre-wrap">
          {{ form.handlingDescription }}
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm" v-if="dialog.type === 'edit'">确 认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="AlarmRecord">
import { listAlarmRecord, getAlarmRecord, updateAlarmRecord } from '@/api/securityControl/alarmRecord';
import { SysAlarmRecordQuery, SysAlarmRecordVO, SysAlarmRecordForm } from '@/api/securityControl/alarmRecord/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const alarmList = ref<SysAlarmRecordVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

interface AlarmRecordQuery extends SysAlarmRecordQuery {
  alarmTimeRange?: [string, string];
}

const queryParams = ref<AlarmRecordQuery>({
  pageNum: 1,
  pageSize: 10,
  deviceName: '',
  configName: '',
  content: '',
  handlingStatus: undefined,
  alarmTimeRange: undefined
});

const queryFormRef = ref();

const dialog = ref({
  visible: false,
  title: '',
  type: '' // edit | view
});

interface AlarmRecordDetail extends SysAlarmRecordVO {
  handlingDescription?: string;
}

const form = ref<AlarmRecordDetail>({
  id: '',
  alarmTime: '',
  deviceName: '',
  alarmCode: '',
  configName: '',
  content: '',
  handlingStatus: '',
  handlingDescription: ''
});

const getList = async () => {
  loading.value = true;
  const params = { ...queryParams.value };
  if (params.alarmTimeRange && params.alarmTimeRange.length === 2) {
    params.beginAlarmTime = params.alarmTimeRange[0];
    params.endAlarmTime = params.alarmTimeRange[1];
  }
  delete params.alarmTimeRange;

  try {
    const res = await listAlarmRecord(params);
    alarmList.value = res.data.records;
    total.value = res.data.total;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.alarmTimeRange = undefined;
  handleQuery();
};

const resetForm = () => {
  form.value = {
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

const handleProcess = async (row: SysAlarmRecordVO) => {
  resetForm();
  const res = await getAlarmRecord(row.id);
  Object.assign(form.value, res.data);
  dialog.value = {
    visible: true,
    title: '处理告警',
    type: 'edit'
  };
};

const handleView = async (row: SysAlarmRecordVO) => {
  resetForm();
  const res = await getAlarmRecord(row.id);
  Object.assign(form.value, res.data);
  dialog.value = {
    visible: true,
    title: '查看告警',
    type: 'view'
  };
};

const submitForm = async () => {
  if (!form.value.handlingDescription) {
    proxy?.$modal.msgWarning('请输入处理描述');
    return;
  }
  const data: SysAlarmRecordForm = {
    id: form.value.id,
    handlingStatus: '1',
    handlingDescription: form.value.handlingDescription
  };

  await updateAlarmRecord(data);
  proxy?.$modal.msgSuccess('处理成功');
  dialog.value.visible = false;
  getList();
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
</style>
