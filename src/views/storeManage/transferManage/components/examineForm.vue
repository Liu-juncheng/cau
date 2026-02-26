<template>
  <el-dialog title="审核入库" v-model="visible" width="80%" append-to-body @close="onClose">
    <el-form ref="queryFormRef" :model="detail" label-width="auto">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-form-item label="调拨单编号" prop="code">
            <el-input placeholder="调拨单编号" disabled v-model="detail.code" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="调入仓库" prop="toWarehouseName">
            <el-input placeholder="调拨单编号" disabled v-model="detail.toWarehouseName" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="供应站" prop="submitter">
            <el-input placeholder="供应站" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="制单人" prop="preparedName">
            <el-input placeholder="制单人" disabled v-model="detail.preparedName" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input placeholder="备注" disabled v-model="detail.remark" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <el-table :data="tableData" class="">
        <el-table-column type="seq" label="序号" width="60" align="center" />
        <!-- <el-table-column prop="id" label="采购单号" width="180" /> -->
        <el-table-column prop="commodityCode" label="产品编号" width="180" />
        <el-table-column prop="commodityName" label="产品名称" width="180" />
        <el-table-column prop="spec" label="规格型号" />
        <el-table-column prop="unit" label="计量单位" />
        <el-table-column prop="fromWarehouseId" label="调出仓库" width="180">
          <template #default="scope">
            {{ getWarehouseName(scope.row.fromWarehouseId) }}
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="调拨数量" />
        <el-table-column prop="price" label="含税单价" />
        <el-table-column prop="amount" label="含税金额" />
        <el-table-column prop="currentInventory" label="现存量" />
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </div>
    <div class="flex justify-around my-[20px]">
      <div>产品种类：{{ categoryTotal }}</div>
      <div>产品总数：{{ tableData.length }}</div>
      <div>合计金额（元）：{{ totalAmount }}</div>
    </div>
    <div class="flex align-center">
      <el-form ref="queryFormRef" :model="form" :rules="rules" label-width="auto" inline>
        <el-form-item label="审核结果" prop="examinVal">
          <div class="flex align-center w-[250px]">
            <el-radio-group v-model="form.examinVal">
              <el-radio value="2">通过</el-radio>
              <el-radio label="3">不通过</el-radio>
            </el-radio-group>
          </div>
        </el-form-item>
        <el-form-item label="审核意见" prop="comment">
          <div>
            <el-input placeholder="请输入审核意见" v-model="form.comment" />
          </div>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="flex justify-center">
        <el-button type="default" class="btn" @click="onClose">关闭</el-button>
        <el-button type="primary" class="btn" @click="onSubmit">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { ref, watch, reactive, toRaw, computed, onMounted } from 'vue';
import { transferGet } from '@/api/storeManage/transferManage/index';
import Decimal from 'decimal.js';
import { approveId, rejectId } from '@/api/storeManage/transferManage/index';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';

const { proxy } = getCurrentInstance();
const emits = defineEmits(['submit', 'close']);

const visible = defineModel();
const props = defineProps({
  id: {
    type: String,
    default: ''
  },
  rowData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

const queryFormRef = ref(null);
const form = ref({
  comment: '',
  examinVal: ''
});
const warehouseList = ref([]);
const rules = {
  examinVal: [{ required: true, message: '请选择审核结果', trigger: 'change' }],
  comment: [{ required: true, message: '请输入审核意见', trigger: 'blur' }]
};
const detail = ref({});
const tableData = ref([]);
const totalAmount = computed(() => {
  return tableData.value.reduce((acc, cur) => {
    const amount = Decimal(cur.quantity || 0)
      .mul(Decimal(cur.price || 0))
      .toNumber();
    return Decimal(acc).add(Decimal(amount)).toNumber();
  }, 0);
}); // 合计金额
// 产品种类
const categoryTotal = computed(() => {
  const setArr = new Set();
  tableData.value.forEach((item) => {
    setArr.add(item.categoryId);
  });
  return setArr.size;
});
/**/
onMounted(() => {
  if (Object.keys(props.rowData).length > 0) {
    detail.value = { ...props.rowData };
    tableData.value = props.rowData.items || [];
  }
  console.log(detail.value);
  _getWarehouseList();
});
/*函数*/
// 获取调入仓库
async function _getWarehouseList() {
  try {
    const res = await getWarehouseList({});
    warehouseList.value = res.rows;
  } catch (error) {
    console.error('获取仓库列表失败：', error);
  }
}
// 获取仓库名称
function getWarehouseName(id) {
  return warehouseList.value.find((item) => item.id === id)?.name;
}
//关闭
function onClose() {
  queryFormRef.value.resetFields();
  tableData.value = [];
  // pagination.value.pageNum = 1;
  // pagination.value.pageSize = 20;
  visible.value = false;
  emits('close');
}
async function onSubmit() {
  console.log('queryFormRef', form.value);

  await queryFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      await proxy?.$modal.confirm('确定保存吗?');
      try {
        if (form.value.examinVal == 2) {
          const res = await approveId({ id: detail.value.pendingApprovalTaskId, comment: form.value.comment });
        } else if (form.value.examinVal == 3) {
          const res = await rejectId({ id: detail.value.pendingApprovalTaskId, comment: form.value.comment });
          // 审核不通过
        }
        emits('submit');
        proxy?.$modal.msgSuccess('提交成功');
        visible.value = false;
      } catch (e) {
        console.log('调拨审核失败：', e);
        proxy?.$modal.msgError(e.msg);
        return;
      }
    } else {
      console.log('error submit!', fields);
    }
  });
}
// 产品选择
const onProductSelect = (arr) => {
  const item = arr[0];
  console.log('item', item);
  tableData.value = [...tableData.value, item];
};
</script>
<style scoped>
.btn {
  width: 150px;
  height: 40px;
}
</style>
