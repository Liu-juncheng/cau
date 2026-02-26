<template>
  <div class="app-container">
    <!-- 查询条件 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
      <el-form-item label="流程名称" prop="processName">
        <el-input v-model="queryParams.processName" placeholder="请输入流程名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮区域 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格区域 -->
    <el-table style="height: 100vh" v-loading="loading" :data="processList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" type="index" width="60" align="center" />
      <el-table-column label="流程编码" align="center" prop="processCode" />
      <el-table-column label="流程名称" align="center" prop="processName" />
      <el-table-column label="流程描述" align="center" prop="description" />
      <el-table-column label="排序" align="center" prop="sortOrder" />
      <el-table-column label="创建人" align="center" prop="createByName" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <el-switch v-model="scope.row.status" :active-value="0" :inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页组件 -->
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加或修改流程配置对话框 -->
    <el-dialog :title="title" v-model="open" width="60%" append-to-body @closed="handleDialogClosed">
      <el-form ref="processRef" :model="form" :rules="rules" label-width="auto" label-position="top">
        <el-form-item label="业务" prop="processCode">
          <el-select v-model="form.processCode" placeholder="请选择" clearable>
            <el-option v-for="item in flow_code" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
        <el-form-item label="流程图" prop="form.nodes">
          <processSet v-model="form.nodes" ref="processSetRef" :isHorizontal="true" v-if="open" />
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

<script setup name="ProcessManage" lang="ts">
import { listProcess, addProcess, updateProcess, delProcess, getProcess, updateProcessStatus } from '@/api/system/processManage/index';
import { ProcessVO, ProcessQuery, ProcessForm } from '@/api/system/processManage/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { flow_code, order_status, gas_usage } = toRefs(proxy?.useDict('flow_code', 'order_status', 'gas_usage'));

// 定义变量
const processList = ref<ProcessVO[]>([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref('');

const processSetRef = ref(null);

// 查询参数
const initQueryParams: ProcessQuery = {
  pageNum: 1,
  pageSize: 30,
  processName: ''
};

// 表单参数
const initFormData: ProcessForm = {
  id: undefined,
  processCode: '',
  processName: '',
  description: '',
  status: 0,
  sortOrder: 0,
  nodes: [],
  remark: ''
};

const data = reactive<PageData<ProcessForm, ProcessQuery>>({
  queryParams: { ...initQueryParams },
  form: { ...initFormData },
  rules: {
    processCode: [{ required: true, message: '流程编码不能为空', trigger: 'blur' }],
    processName: [{ required: true, message: '流程名称不能为空', trigger: 'blur' }],
    description: [{ required: true, message: '流程描述不能为空', trigger: 'blur' }],
    sortOrder: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
  }
});
const { queryParams, form, rules } = toRefs(data);

// 表单引用
const queryRef = ref<ElFormInstance>();
const processRef = ref<ElFormInstance>();

/** 查询流程列表 */
function getList() {
  loading.value = true;
  listProcess(queryParams.value)
    .then((res: any) => {
      processList.value = res.rows || [];
      total.value = res.total || 0;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
      proxy?.$modal.msgError('获取数据失败');
    });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields();
  handleQuery();
}

/** 删除按钮操作 */
function handleDelete(row?: ProcessVO) {
  const deleteIds = row ? [row.id] : ids.value;
  proxy?.$modal
    .confirm('是否确认删除流程编号为"' + row.processName + '"的数据项？')
    .then(() => {
      return delProcess([deleteIds]);
    })
    .then(() => {
      getList();
      proxy?.$modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 多选框选中数据 */
function handleSelectionChange(selection: ProcessVO[]) {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  open.value = true;
  title.value = '添加流程';
  console.log('每次打开弹窗', form.value);
}

/** 修改按钮操作 */
function handleUpdate(row?: ProcessVO) {
  const id = row?.id || ids.value[0];
  getProcess(id).then((response) => {
    console.log('response-详情数据---', response);
    form.value = response.data;
    open.value = true;
    title.value = '修改流程';
  });
}

/** 提交按钮 */
function submitForm() {
  processRef.value?.validate((valid) => {
    if (valid) {
      console.log('form======保存前', form.value);
      const selected = flow_code.value.find((item) => item.value === form.value.processCode);
      const reviewerNode = processSetRef.value.viewProcess.filter((item) => item.type === 'reviewNode');
      console.log('reviewerNode-获取到的节点', reviewerNode);
      const startNode = {
        nodeCode: 'startNode',
        nodeName: '开始节点',
        nodeType: 0,
        approverType: 1,
        approvalMode: 3,
        rejectType: 1,
        sortOrder: 1
      };
      const nodeList = reviewerNode.map((item, index) => {
        return {
          nodeCode: item.nodeCode,
          nodeName: item.nodeName,
          nodeType: 1,
          approverType: 1,
          approverIds: item.reviewerId,
          approvalMode: 3,
          rejectType: 1,
          sortOrder: index + 2
        };
      });
      const endNode = {
        nodeCode: 'endNode',
        nodeName: '结束节点',
        nodeType: 2,
        approverType: 1,
        approvalMode: 3,
        rejectType: 1,
        sortOrder: nodeList.length + 2
      };
      const params = {
        id: form.value.id ? form.value.id : '',
        processCode: form.value.processCode,
        processName: selected?.label ?? '',
        remark: form.value.remark,
        nodes: [startNode, ...nodeList, endNode]
      };
      console.log('form提交的======参数', params);
      addProcess(params).then((response) => {
        proxy?.$modal.msgSuccess('保存成功');
        open.value = false;
        getList();
      });
    }
  });
}

/** 流程状态修改 */
function handleStatusChange(row: ProcessVO) {
  const text = row.status === 0 ? '启用' : '停用';
  proxy?.$modal
    .confirm(`确认要 "${text}" ${row.processName} 流程吗?`)
    .then(() => {
      return updateProcessStatus({ id: row.id, status: row.status });
    })
    .then(() => {
      proxy?.$modal.msgSuccess(text + '成功');
    });
}

/** 取消按钮 */
function cancel() {
  open.value = false;
}

/** 弹窗关闭时重置流程节点 */
function handleDialogClosed() {
  processRef.value?.resetFields();
  form.value = { ...initFormData };
  open.value = false;
}

onMounted(() => {
  getList();
});
</script>
