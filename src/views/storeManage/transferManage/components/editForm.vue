<template>
  <el-dialog :title="title" v-model="visible" width="65%" append-to-body @close="onClose">
    <el-form ref="queryFormRef" :model="form" :rules="rules" label-width="auto">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="调入仓库" prop="toWarehouseId">
            <el-select v-model="form.toWarehouseId" placeholder="请选择调入仓库" clearable @change="onSelecttoWarehouseId">
              <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="备注" prop="remark">
            <el-input placeholder="请输入备注" v-model="form.remark" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="flex justify-end mb-[20px]">
      <el-button text icon="Plus" type="info" bg @click="handleSelect">选择产品</el-button>
    </div>
    <div>
      <el-table :data="tableData" max-height="500">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="commodityCode" label="产品编号" width="80" />
        <el-table-column prop="commodityName" label="产品名称" width="80" />
        <el-table-column prop="spec" label="规格型号" />
        <el-table-column prop="unit" label="计量单位" />
        <el-table-column prop="" label="调出仓库" width="180">
          <template #default="scope">
            <el-select v-model="scope.row.fromWarehouseId" placeholder="请选择调出仓库" clearable @change="onSelectfromWarehouseId($event, scope)">
              <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="" label="调拨数量">
          <template #default="scope">
            <el-input
              min="1"
              :max="scope.currentInventory"
              placeholder="请输入调拨数量"
              v-model="scope.row.quantity"
              @input="onInputQuantity($event, scope)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="" label="含税单价">
          <template #default="scope">
            <el-input placeholder="请输入含税单价" v-model="scope.row.price" />
          </template>
        </el-table-column>
        <el-table-column prop="" label="含税金额">
          <template #default="scope">
            {{
              Decimal(scope.row.quantity || 0)
                .mul(Decimal(scope.row.price || 0))
                .toFixed(2)
            }}
            <!-- <el-input disabled="true" placeholder="请输入含税金额" v-model="scope.row.amount" /> -->
          </template>
        </el-table-column>
        <el-table-column prop="currentInventory" label="现存量"> </el-table-column>
        <el-table-column prop="" label="备注">
          <template #default="scope">
            <el-input placeholder="请输入备注" v-model="scope.row.remark" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="left" fixed="right" class-name="small-padding fixed-width" width="100">
          <template #default="scope">
            <el-tooltip content="删除" placement="top">
              <el-button link type="danger" @click="onDelete(scope)">删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <!-- <div v-if="total > 0" class="flex justify-end mt-[15px]">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          layout="total, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div> -->
    </div>
    <div class="flex justify-around mt-[20px]">
      <div>产品种类：{{ categoryTotal }}</div>
      <div>产品总数：{{ tableData.length }}</div>
      <div>合计金额（元）：{{ totalAmount }}</div>
    </div>
    <template #footer>
      <div class="flex justify-end">
        <el-button type="default" @click="onClose">关闭</el-button>
        <el-button type="primary" @click="onSubmit">保存</el-button>
      </div>
    </template>
  </el-dialog>
  <!-- 选择产品 -->
  <ProductTreeSelect multiple v-model="productVisible" @selection-change="onProductSelect" />
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import Decimal from 'decimal.js';
import { transferPost, transferPut, store_warehouseId, transferDeleteId } from '@/api/storeManage/transferManage/index';

const { proxy } = getCurrentInstance();
const emits = defineEmits(['submit']);
const visible = defineModel();
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

const queryFormRef = ref(null);
const warehouseList = ref([]); // 调入仓库
const productVisible = ref(false);
const rules = {
  toWarehouseId: [{ required: true, message: '请选择调入仓库', trigger: 'blur' }]
};
const form = ref({
  fromWarehouseId: '',
  id: '',
  items: [],
  remark: '',
  toWarehouseId: ''
});
const tableData = ref([]);
const pagination = ref({
  pageSize: 5,
  pageNum: 1
}); // 分页

const total = computed(() => {
  return tableData.value.length;
});
const isNew = computed(() => {
  return !form.value.id;
});
const title = computed(() => {
  return isNew.value ? '新增调拨' : '编辑调拨';
});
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
    form.value = { ...props.rowData };
    tableData.value = props.rowData.items || [];
    // // 循环获取 现存量
    // tableData.value.forEach((item, index) => {
    //   const obj = {
    //     specId: item.commoditySpecId,
    //     fromWarehouseId: item.fromWarehouseId
    //   };
    //   _store_warehouseId(index, obj);
    // });
  }
  _getWarehouseList();
});
/*函数*/
function onInputQuantity(e, scope) {
  const num = Number(e);
  if (num > scope.row.currentInventory) {
    proxy?.$modal.msgError('调拨数量不能大于现存量');
    scope.row.quantity = '';
  }
}
// 查询指定规格的库存
async function _store_warehouseId(index, data = {}) {
  const reqdata = {
    warehouseId: data.fromWarehouseId,
    specId: data.specId
  };
  try {
    const res = await store_warehouseId(reqdata);
    const resdata = res.data;
    if (res.code === 200) {
      tableData.value[index].currentInventory = resdata.inventory;
    }
  } catch (error) {
    console.log(error);
  }
}
//选择调入仓库
function onSelecttoWarehouseId(e) {
  if (tableData.value.some((v) => v.fromWarehouseId == form.value.toWarehouseId)) {
    proxy?.$modal.msgError('调入仓库不能与调出仓库相同');
    form.value.toWarehouseId = '';
  }
}
//选择调出仓库
function onSelectfromWarehouseId(e, scope) {
  const index = scope.$index;
  if (e == form.value.toWarehouseId) {
    proxy?.$modal.msgError('调出仓库不能与调入仓库相同');
    tableData.value[index].fromWarehouseId = '';
  }
  _store_warehouseId(scope.$index, {
    fromWarehouseId: e,
    specId: scope.row.id
  });
}
//关闭
function onClose() {
  queryFormRef.value.resetFields();
  tableData.value = [];
  pagination.value.pageNum = 1;
  pagination.value.pageSize = 20;
  onToggleVisible(false);
  emits('close');
}
// 获取调入仓库
async function _getWarehouseList() {
  try {
    const res = await getWarehouseList({});
    warehouseList.value = res.rows;
  } catch (error) {
    console.error('获取仓库列表失败：', error);
  }
}
function handleSelect() {
  productVisible.value = true;
}
function handleSizeChange() {}
function handleCurrentChange(e) {}
function getList(e) {
  // 获取列表数据
  console.log('e', e);
}
// 删除
async function onDelete(scope) {
  const index = scope.$index;
  try {
    await proxy?.$modal.confirm('确定删除该数据吗?');
    tableData.value.splice(index, 1);
    proxy?.$modal.msgSuccess('删除成功');
    getList();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交失败:', error);
    }
  }
  // if (isNew.value) {
  //   try {
  //     await proxy?.$modal.confirm('确定删除该数据吗?');
  //     tableData.value.splice(index, 1);
  //     proxy?.$modal.msgSuccess('删除成功');
  //     getList();
  //   } catch (error) {
  //     if (error !== 'cancel') {
  //       console.error('提交失败:', error);
  //     }
  //   }
  // } else {
  //   // 调用接口删除
  //   try {
  //     await proxy?.$modal.confirm('确定删除该数据吗?');
  //     const res = await transferDeleteId({ orderId: scope.row.orderId, id: scope.row.id });
  //     if (res.code == 200) {
  //       tableData.value.splice(index, 1);
  //       proxy?.$modal.msgSuccess('删除成功');
  //     }
  //     getList();
  //   } catch (error) {
  //     if (error !== 'cancel') {
  //       console.error('提交失败:', error);
  //     }
  //   }
  // }
}
// 关闭弹层
function onToggleVisible(v) {
  visible.value = v;
}

async function onSubmit() {
  // if (tableData.value.length == 0) {
  //   return onToggleVisible(false);
  // }
  let msg = '',
    ok = true;
  await queryFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      tableData.value.some((v) => {
        if (!v.fromWarehouseId) {
          msg = '请填写调出仓库';
          ok = false;
          return true;
        }
        if (!v.quantity || v.quantity <= 0) {
          msg = '请填写正确的调拨数量';
          ok = false;
          return true;
        }
        if (!v.price || v.price <= 0) {
          msg = '请填写正确的含税单价';
          ok = false;
          return true;
        }
      });
      if (!ok) {
        return proxy?.$modal.msgError(msg);
      }
      await proxy?.$modal.confirm('确定保存吗?');
      _transferPost();
    } else {
      console.log('error submit!', fields);
    }
  });
}
// 接口提交
async function _transferPost() {
  const items = tableData.value.map((v) => {
    return {
      specId: isNew.value ? v.id : v.commoditySpecId,
      fromPositionId: v.fromPositionId || '',
      fromWarehouseId: v.fromWarehouseId,
      toWarehouseId: v.toWarehouseId || '',
      toPositionId: v.toPositionId || '',
      quantity: v.quantity,
      price: v.price,
      remark: v.remark
    };
  });
  const reqdata = {
    id: form.value.id,
    fromWarehouseId: form.value.fromWarehouseId,
    toWarehouseId: form.value.toWarehouseId,
    remark: form.value.remark,
    items: items
  };
  try {
    if (isNew.value) {
      await transferPost(reqdata);
    } else {
      await transferPut(reqdata);
    }
    proxy?.$modal.msgSuccess(title.value + '成功');
    emits('submit', { tableData: tableData.value });
    onClose();
  } catch (error) {
    return proxy?.$modal.msgError('提交失败');
  }
}
// 产品选择
const onProductSelect = (arr) => {
  arr.forEach((item) => {
    const obj = {
      ...item.originData,
      spec: item.originData.name,
      fromPositionId: '',
      fromWarehouseId: '',
      toPositionId: '',
      toWarehouseId: '',
      quantity: '',
      price: '',
      amount: '',
      currentInventory: 1,
      remark: ''
    };
    if (tableData.value.some((v) => v.id === obj.id)) {
      proxy?.$modal.msgError('该产品已存在');
      return;
    }
    tableData.value.push(obj);
  });
};
</script>
<style scoped></style>
