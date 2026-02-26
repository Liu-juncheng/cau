<template>
  <el-dialog title="调拨详情" v-model="visible" width="80%" append-to-body>
    <div class="flex align-center tab-wrap width-[100%] mb-[20px]">
      <div
        v-for="(item, index) in tabList"
        :key="index"
        class="tab-item"
        :class="index == activeTabIndex ? 'active' : ''"
        @click="onChangeTab(index)"
      >
        {{ item.title }}
      </div>
    </div>
    <template v-if="activeTabIndex == 0">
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
      <!-- <template v-if="showExamin">
        <div class="flex align-center mb-[10px]">
          <div class="w-[250px]">审核结果</div>
          <div>审核意见</div>
        </div>
        <div class="flex align-center">
          <div class="flex align-center w-[250px]">
            <el-radio-group v-model="detail.status">
              <el-radio value="2" disabled>通过</el-radio>
              <el-radio label="3" disabled>不通过</el-radio>
            </el-radio-group>
          </div>
          <div>
            <el-input placeholder="审核意见" disabled v-model="detail.auditRemark" />
          </div>
        </div>
      </template> -->
    </template>
    <!-- 审核信息 -->
    <template v-if="showExamin && activeTabIndex == 1">
      <div class="border">
        <el-row class="bg-[#f5f5f5]">
          <el-col :span="6" class="text-center border-right py-[10px]">操作</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">人员</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">时间</el-col>
          <el-col :span="6" class="text-center py-[10px]">审批意见</el-col>
        </el-row>
        <el-row v-for="(item, index) in instanceRecords" class="bg-[#fff] border">
          <el-col :span="6" class="text-center border-right py-[10px]">
            {{ _getStatusName(item.status) }}
          </el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">{{
            item.paaroverNameTranslation ? item.paaroverNameTranslation : '无'
          }}</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">{{ item.approvalTime }}</el-col>
          <el-col :span="6" class="text-center py-[10px]">{{ item.approvalComment ? item.approvalComment : '无' }}</el-col>
        </el-row>
        <!--
        <el-row class="bg-[#fff] border">
          <el-col :span="6" class="text-center border-right py-[10px]">审核通过</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">张三</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">2025-01-02 14：55：55</el-col>
          <el-col :span="6" class="text-center py-[10px]">无</el-col>
        </el-row>
        <el-row class="bg-[#fff] border">
          <el-col :span="6" class="text-center border-right py-[10px]">审核不通过</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">张三</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">2025-01-02 14：55：55</el-col>
          <el-col :span="6" class="text-center py-[10px]">无</el-col>
        </el-row>
        <el-row class="bg-[#fff] border">
          <el-col :span="6" class="text-center border-right py-[10px]">审核中</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">张三</el-col>
          <el-col :span="6" class="text-center border-right py-[10px]">2025-01-02 14：55：55</el-col>
          <el-col :span="6" class="text-center py-[10px]">无</el-col>
        </el-row> -->
      </div>
    </template>
    <template #footer>
      <div class="flex justify-center">
        <el-button type="default" class="btn" @click="onClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { transferGet } from '@/api/storeManage/transferManage/index';
import Decimal from 'decimal.js';
import { getWarehouseList } from '@/api/storeManage/warehouseManage/index';
import { instanceId } from '@/api/storeManage/transferManage/index';

const { proxy } = getCurrentInstance();
const visible = defineModel();

const props = defineProps({
  id: {
    type: String,
    default: ''
  }
});
const emits = defineEmits(['submit']);

const detail = ref({});
const instanceRecords = ref({}); // 审核信息
const warehouseList = ref([]);
const tabList = ref([{ title: '调拨单' }, { title: '审核信息' }]);
const activeTabIndex = ref(0);
// const productVisible = ref(false);

const tableData = ref([]);
// const examineVal = ref(''); // 审核的值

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
const showExamin = computed(() => {
  return detail.value.status == 2 || detail.value.status == 3;
}); // 是否展示审核信息
/**/
onMounted(() => {
  _transferGet();
  _getWarehouseList();
});
/*函数*/
// 获取状态名称
function _getStatusName(status) {
  const s = Number(status);
  switch (s) {
    case 0:
      return '待审批';
      break;
    case 1:
      return '已同意';
      break;
    case 2:
      return '已拒绝';
      break;
    case 3:
      return '已转交';
      break;
    case 4:
      return '已撤销';
      break;
    default:
      return '未知状态';
      break;
  }
}
// 获取审批任务
async function _instanceId() {
  try {
    const res = await instanceId({ instanceId: detail.value.auditInstanceId });
    if (res.code === 200) {
      instanceRecords.value = res.data;
    }
    console.log('获取审批任务：', res);
  } catch (error) {
    console.error('获取审批任务失败：', error);
  }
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
// 获取仓库名称
function getWarehouseName(id) {
  return warehouseList.value.find((item) => item.id === id)?.name;
}
async function _transferGet() {
  try {
    const res = await transferGet({ id: props.id });
    console.log('获取调拨单详情：', res);
    if (res.code === 200) {
      detail.value = res.data;
      tableData.value = detail.value.items;
    }
  } catch (e) {
    console.log('获取调拨单详情失败：', e);
    proxy?.$modal.msgError('获取调拨单详情失败');
  }
}
// 切换tab
function onChangeTab(index) {
  activeTabIndex.value = index;
  switch (index) {
    case 0:
      break;
    case 1:
      _instanceId();
      break;
    default:
      break;
  }
}

function onClose() {
  visible.value = false;
}
function onSubmit() {
  visible.value = false;
  emits('submit', { tableData: tableData.value });
}
// 产品选择
const onProductSelect = (arr) => {
  const item = arr[0];
  console.log('item', item);
  tableData.value = [...tableData.value, item];
};
</script>
<style scoped lang="scss">
.btn {
  width: 150px;
  height: 40px;
}
.tab-wrap {
  border-bottom: 1px solid #eee;
}
.tab-item {
  padding: 8px 16px;
  position: relative;
  cursor: pointer;
  &.active {
    color: #4daee1;
    &:after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 2px;
      background: #4daee1;
    }
  }
}
.border {
  border: 1px solid #eee;
}
.border-right {
  border-right: 1px solid #eee;
}
</style>
