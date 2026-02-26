<template>
  <div :class="['view-content', { 'no-padding': isIndexComponent }]">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户姓名" prop="customerName">
              <el-input v-model="queryParams.customerName" placeholder="请输入客户姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="customerPhone">
              <el-input v-model="queryParams.customerPhone" placeholder="请输入客户电话" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="投诉类型" prop="complaintType">
              <el-select v-model="queryParams.complaintType" placeholder="请选择投诉类型" clearable>
                <el-option v-for="item in complaint_type" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="回复状态" prop="replyStatus" v-if="!isIndexComponent">
              <el-select v-model="queryParams.replyStatus" placeholder="请选择回复状态" clearable>
                <el-option v-for="item in replyStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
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
      <el-table style="height: 100vh" v-loading="loading" border :data="complaintList" @selection-change="handleSelectionChange">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="姓名" align="center" prop="customerName" />
        <el-table-column label="手机号" align="center" prop="customerPhone" />
        <el-table-column label="身份证号" align="center" prop="customerIdCard" />
        <el-table-column label="投诉类型" align="center" prop="complaintTypeLabel" />
        <el-table-column label="送气工" align="center" prop="courierName" />
        <el-table-column label="内容" align="center" prop="content" :show-overflow-tooltip="true" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="回复状态" align="center" prop="replied">
          <template #default="scope">
            <el-tag :type="scope.row.replied ? 'success' : 'warning'">
              {{ scope.row.replied ? '已回复' : '未回复' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="回复人" align="center" prop="replyUserName" />
        <el-table-column label="回复时间" align="center" prop="replyTime" />
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="详情" placement="top" v-if="scope.row.replied">
              <el-button link type="primary" @click="handleOperation(scope.row, 'detail')">详情</el-button>
            </el-tooltip>
            <el-tooltip content="回复" placement="top" v-else>
              <el-button link type="primary" @click="handleOperation(scope.row, 'reply')" :disabled="scope.row.replied">回复</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 详情/回复对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="60%" append-to-body>
      <el-form ref="replyFormRef" :disabled="dialog.type === 'detail'" :model="form" :rules="rules" label-width="auto">
        <template v-if="dialog.type === 'detail'">
          <el-row :gutter="30">
            <el-col :span="8">
              <el-form-item label="客户姓名">
                <el-input v-model="form.customerName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="客户电话">
                <el-input v-model="form.customerPhone" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="客户身份证号">
                <el-input v-model="form.customerIdCard" readonly />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="30">
            <el-col :span="8">
              <el-form-item label="投诉类型">
                <el-input v-model="form.complaintTypeLabel" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="送气工">
                <el-input v-model="form.courierName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="创建时间">
                <el-input v-model="form.createTime" readonly />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <el-row :gutter="30">
          <el-col>
            <el-form-item label="投诉内容">
              <el-input v-model="form.content" type="textarea" :rows="4" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30">
          <el-col :span="12">
            <el-form-item label="附件">
              <imagePreview :src="form.attachments" :width="100" :height="100" />
            </el-form-item>
          </el-col>
        </el-row>

        <template v-if="dialog.type === 'detail'">
          <el-row :gutter="30">
            <el-col :span="12">
              <el-form-item label="回复人">
                <el-input v-model="form.replyUserName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="回复时间">
                <el-input v-model="form.replyTime" readonly />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <el-row :gutter="30">
          <el-col>
            <el-form-item label="回复内容" prop="replyContent">
              <el-input v-model="form.replyContent" type="textarea" :rows="4" placeholder="请输入回复内容" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">关 闭</el-button>
          <el-button type="primary" @click="submitReply" v-if="dialog.type === 'reply'">确 认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Complaint" lang="ts">
import { getComplaintList, getComplaintDetail, replyComplaint } from '@/api/infoManage/complaintManage/index';
import { complaintVO, complaintQuery, complaintForm } from '@/api/infoManage/complaintManage/types';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const { complaint_type, order_status } = toRefs(proxy?.useDict('complaint_type', 'order_status'));

const complaintList = ref<complaintVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const replyFormRef = ref<ElFormInstance>();

const props = defineProps({
  componentData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

// 回复状态选项
const replyStatusOptions = ref<{ value: number; label: string }[]>([
  { value: 0, label: '未回复' },
  { value: 1, label: '已回复' }
]);

const initQueryParams: complaintQuery = {
  pageNum: 1,
  pageSize: 30,
  customerName: '',
  customerPhone: '',
  complaintType: '',
  replied: '',
  replyStatus: null
};

const initFormData: complaintForm = {
  id: undefined,
  customerName: '',
  customerPhone: '',
  customerIdCard: '',
  complaintType: '',
  content: '',
  createTime: '',
  attachments: [],
  replied: false,
  courierName: '',
  courierPhone: '',
  replyUserName: '',
  replyTime: '',
  replyContent: ''
};

const data = reactive<PageData<complaintForm, complaintQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    replyContent: [{ required: true, message: '回复内容不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const dialog = ref<DialogConfig<any>>({
  loading: false,
  visible: false,
  title: '',
  type: ''
});

/** 查询投诉列表 */
const getList = async () => {
  loading.value = true;
  try {
    const response = await getComplaintList(queryParams.value);
    complaintList.value = response.rows;
    total.value = response.total;
  } catch (error) {
    console.error('获取投诉列表失败:', error);
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.componentData,
  async (newVal) => {
    if (!newVal?.queryParams) return;
    queryParams.value = {
      ...queryParams.value,
      ...newVal.queryParams,
      pageNum: 1
    };
    await getList();
  },
  { immediate: true, deep: true }
);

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

/** 详情/回复按钮操作 */
const handleOperation = async (row: complaintVO, type: string): Promise<void> => {
  try {
    const response = await getComplaintDetail(row.id!);
    form.value = response.data;

    if (type === 'detail') {
      dialog.value.title = '投诉详情';
      dialog.value.type = 'detail';
    } else {
      dialog.value.title = '回复投诉';
      dialog.value.type = 'reply';
      // 回复时清空回复内容
      form.value.replyContent = '';
    }
    dialog.value.visible = true;
  } catch (error) {
    console.error('获取投诉详情失败:', error);
    proxy?.$modal.msgError('获取投诉详情失败');
  }
};

/** 提交回复 */
const submitReply = () => {
  replyFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await replyComplaint(form.value);
        proxy?.$modal.msgSuccess('回复成功');
        dialog.value.visible = false;
        getList();
      } catch (error) {
        console.error('回复失败:', error);
        proxy?.$modal.msgError('回复失败');
      }
    }
  });
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: complaintVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

const isIndexComponent = computed(() => {
  return props.componentData && props.componentData.from == 'index';
});

onMounted(() => {});
</script>
<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
.no-padding {
  padding: 0;
}
</style>
