<template>
  <div class="view-content">
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <right-toolbar :search="false" @query-table="getList"></right-toolbar>
        </el-row>
      </template>
      <el-table style="height: 100vh" v-loading="loading" border :data="scrapBottlePriceList" show-overflow-tooltip>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="规格" align="center" prop="cylinderSpec" />
        <el-table-column label="出厂年份" align="center" prop="manufactureYear" />
        <el-table-column label="产权单位" align="center">
          <template #default="scope">
            <span>
              {{ scope.row.ownershipUnit === '0' ? '秀拓' : '非秀拓' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="回收价格" align="center" prop="recyclePrice" />
        <el-table-column label="创建人" align="center" prop="createByName" />
        <el-table-column label="创建时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" fixed="right" width="120" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加/编辑废瓶回收价格对话框 -->
    <el-dialog :title="dialogTitle" v-model="open" width="30%" append-to-body>
      <el-form ref="scrapBottlePriceFormRef" :model="form" :rules="rules" label-width="auto" label-position="top">
        <!-- 产权单位（单选） -->
        <el-form-item label="产权单位" prop="ownershipUnit">
          <el-radio-group v-model="form.ownershipUnit" @change="handleOwnershipChange">
            <el-radio value="0">秀拓</el-radio>
            <el-radio value="1">非秀拓</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="钢瓶规格" prop="cylinderSpec">
          <el-checkbox-group v-model="form.cylinderSpec" :disabled="form.ownershipUnit === '1'">
            <el-checkbox value="YSP35.5">15kg</el-checkbox>
            <el-checkbox value="YSP118">50kg</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <!-- 出厂年月（日期选择器） -->
        <el-form-item label="出厂年月" prop="manufactureYear">
          <el-date-picker v-model="form.manufactureYear" type="year" placeholder="选择年月" value-format="YYYY" />
          <el-checkbox class="ml-[16px]" v-model="form.includeBeforeYear">选中年份及以前</el-checkbox>
        </el-form-item>

        <!-- 回收价格 -->
        <el-form-item :label="form.ownershipUnit === '0' ? '保证金' : '回收价格'" prop="recyclePrice">
          <el-input v-model="form.recyclePrice" type="number" placeholder="请输入">
            <template #append>元/瓶</template>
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

<script setup name="ScrapBottlePrice" lang="ts">
import {
  getScrapBottlePriceList,
  addScrapBottlePrice,
  updateScrapBottlePrice,
  getScrapBottlePrice,
  delScrapBottlePrice
} from '@/api/system/scrapBottlePrice/index';
import { ScrapBottlePriceForm, ScrapBottlePriceQuery, ScrapBottlePriceVO } from '@/api/system/scrapBottlePrice/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const scrapBottlePriceList = ref<ScrapBottlePriceVO[]>([]);
const loading = ref(true);
const total = ref(0);
const open = ref(false);
const dialogTitle = ref('');

const scrapBottlePriceFormRef = ref<ElFormInstance>();

// 表单数据
const form = ref<any>({
  cylinderSpec: [],
  ownershipUnit: '0',
  manufactureYear: '',
  recyclePrice: null,
  includeBeforeYear: false
});

// 查询参数
const queryParams = ref<ScrapBottlePriceQuery>({
  pageNum: 1,
  pageSize: 30
});

// 表单校验规则
const rules = ref({
  cylinderSpec: [{ required: true, message: '钢瓶规格不能为空', trigger: 'change' }],
  manufactureYear: [{ required: true, message: '出厂年份不能为空', trigger: 'change' }],
  ownershipUnit: [{ required: true, message: '产权单位不能为空', trigger: 'change' }],
  recyclePrice: [{ required: true, message: '回收价格不能为空', trigger: 'blur' }]
});

/** 查询废瓶回收价格列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await getScrapBottlePriceList(queryParams.value);
    scrapBottlePriceList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取废瓶回收价格列表失败:', error);
    proxy?.$message.error('获取数据失败');
  } finally {
    loading.value = false;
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
    cylinderSpec: [],
    manufactureYear: '',
    ownershipUnit: '0',
    recyclePrice: ''
  };
  scrapBottlePriceFormRef.value?.resetFields();
};

/** 产权单位变化 */
const handleOwnershipChange = (val: string) => {
  if (val === '0') {
    form.value.cylinderSpec = [];
  }
  if (val === '1') {
    form.value.cylinderSpec = ['YSP35.5', 'YSP118'];
  }
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  form.value.ownershipUnit = '0';
  open.value = true;
  dialogTitle.value = '新增';
};

/** 修改按钮操作 */
const handleUpdate = async (row: ScrapBottlePriceVO) => {
  reset();
  const { data } = await getScrapBottlePrice(row.id);
  Object.assign(form.value, {
    ...data,
    manufactureYear: data.manufactureYear ? String(data.manufactureYear) : '',
    originalSpec: data.cylinderSpec
  });

  if (data.ownershipUnit === '1') {
    form.value.cylinderSpec = ['YSP35.5', 'YSP118'];
  } else {
    form.value.cylinderSpec = data.cylinderSpec ? [data.cylinderSpec] : [];
  }

  open.value = true;
  dialogTitle.value = '修改';
};

/** 提交按钮 */
const submitForm = () => {
  scrapBottlePriceFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        const specs = form.value.cylinderSpec;
        if (form.value.id) {
          let targetSpec = specs[0];
          if (form.value.ownershipUnit === '1' && form.value.originalSpec) {
            if (specs.includes(form.value.originalSpec)) {
              targetSpec = form.value.originalSpec;
            }
          }
          const payload = { ...form.value, cylinderSpec: targetSpec };
          await updateScrapBottlePrice(payload);
          proxy?.$modal.msgSuccess('修改成功');
        } else {
          const promises = specs.map((spec: string) => {
            const payload = { ...form.value, cylinderSpec: spec };
            delete payload.id;
            return addScrapBottlePrice(payload);
          });
          await Promise.all(promises);
          proxy?.$modal.msgSuccess('新增成功');
        }
        open.value = false;
        getList();
      } catch (error) {
        console.error('保存失败:', error);
        proxy?.$modal.msgError('保存失败');
      }
    }
  });
};
const handleDelete = async (row) => {
  const res = await delScrapBottlePrice([row.id]);
  if (res) {
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  }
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
