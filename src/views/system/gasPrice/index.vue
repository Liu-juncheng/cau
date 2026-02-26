<template>
  <div class="view-content">
    <el-card shadow="never" >
      <template #header>
        <el-row :gutter="10" class="mb8" align="middle">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" :disabled="hasTodayRecord">新增</el-button>
          </el-col>
          <el-col :span="1.5" v-if="hasTodayRecord">
            <el-text type="warning">今日已添加气价记录</el-text>
          </el-col>

          <right-toolbar :search="false" @query-table="getList"></right-toolbar>
        </el-row>
      </template>
      <el-table style="height: 100vh" v-loading="loading" border :data="gasPriceList" show-overflow-tooltip>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="气价" align="center" prop="gasPrice" />
        <el-table-column label="日期" align="center" prop="priceDate" />
        <el-table-column label="创建人" align="center" prop="createByName" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加/编辑气价对话框 -->
    <el-dialog :title="dialogTitle" v-model="open" width="500px" append-to-body>
      <el-form ref="gasPriceFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="气价" prop="gasPrice">
          <el-input v-model="form.gasPrice" type="number" min="0" placeholder="请输入" @input="handleGasPriceInput">
            <template #append>元/升</template>
          </el-input>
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

<script setup name="GasPriceSetting" lang="ts">
import moment from 'moment';
import { getGasPriceList, addGasPrice, updateGasPrice } from '@/api/system/gasPrice/index';
import { GasPriceForm, GasPriceQuery, GasPriceVO } from '@/api/system/gasPrice/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const gasPriceList = ref<GasPriceVO[]>([]);
const loading = ref(true);
const total = ref(0);
const open = ref(false);
const dialogTitle = ref('');

// 计算今日是否已有记录
const hasTodayRecord = computed(() => {
  const today = moment().format('YYYY-MM-DD');
  return gasPriceList.value.some((item) => {
    return moment(item.priceDate).format('YYYY-MM-DD') === today;
  });
});

const gasPriceFormRef = ref<ElFormInstance>();

// 表单数据
const form = ref<GasPriceForm>({
  gasPrice: '',
  priceDate: ''
});

// 查询参数
const queryParams = ref<GasPriceQuery>({
  pageNum: 1,
  pageSize: 30
});

// 表单校验规则
const rules = ref({
  gasPrice: [
    { required: true, message: '气价不能为空', trigger: 'blur' },
    {
      validator: (_rule: any, value: any, callback: any) => {
        if (value === '' || value === null || value === undefined) {
          callback();
          return;
        }
        const num = Number(value);
        if (isNaN(num)) {
          callback(new Error('请输入有效的数字'));
        } else if (num < 0) {
          callback(new Error('气价不能为负数'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  priceDate: [{ required: true, message: '日期不能为空', trigger: 'blur' }]
});

/** 查询气价列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getGasPriceList(queryParams.value);
    gasPriceList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取气价列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/**  移除负号 */
const handleGasPriceInput = (value: string) => {
  if (value && value.toString().includes('-')) {
    form.value.gasPrice = value.toString().replace(/-/g, '');
  }
};

/** 取消按钮 */
const cancel = () => {
  open.value = false;
  reset();
};

/** 表单重置 */
const reset = () => {
  form.value = {
    gasPrice: ''
  };
  gasPriceFormRef.value?.resetFields();
};

/** 新增按钮操作 */
const handleAdd = () => {
  // 检查今日是否已有记录
  const today = moment().format('YYYY-MM-DD');
  const hasTodayRecord = gasPriceList.value.some((item) => {
    return moment(item.priceDate).format('YYYY-MM-DD') === today;
  });

  if (hasTodayRecord) {
    proxy?.$modal.msgWarning('今日已添加气价记录，不能重复添加');
    return;
  }

  reset();
  // 设置默认日期为当前时间
  form.value.priceDate = moment().format('YYYY-MM-DD HH:mm:ss');
  open.value = true;
  dialogTitle.value = '添加气价';
};

/** 修改按钮操作 */
const handleUpdate = (row: GasPriceVO) => {
  reset();
  Object.assign(form.value, row);
  open.value = true;
  dialogTitle.value = '修改气价';
};

/** 提交按钮 */
const submitForm = () => {
  gasPriceFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      const isEdit = form.value.id !== undefined;
      try {
        if (isEdit) {
          await updateGasPrice(form.value);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          await addGasPrice(form.value);
          proxy?.$modal.msgSuccess('新增成功');
        }
        open.value = false;
        getList();
      } catch (error) {
        console.error(isEdit ? '修改失败:' : '新增失败:', error);
      }
    }
  });
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.view-content {
  padding: 16px;
  background: #f7f7f7;
}
</style>
