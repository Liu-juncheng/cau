<template>
  <el-card>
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
    <el-form ref="queryFormRef" :model="queryParams" label-width="auto">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="调拨单编号" prop="code">
            <el-input placeholder="请输入调拨单编号" v-model="queryParams.code" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="调入仓库" prop="toWarehouseId">
            <el-select v-model="queryParams.toWarehouseId" placeholder="请选择调入仓库" clearable>
              <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="提交人" prop="submitter">
            <el-input placeholder="请输入提交人" />
          </el-form-item>
        </el-col>
      </el-row>
      <div class="mb-4 flex justify-end">
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </div>
    </el-form>
    <div>
      <el-table :data="tableData" height="46vh" class="">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="id" label="调拨单位" />
        <el-table-column prop="id" label="调入仓库" />
        <el-table-column prop="name" label="提交供应站" />
        <el-table-column prop="address" label="调拨数量" />
        <el-table-column prop="address" label="制单人" />
        <el-table-column label="操作" align="left" fixed="right" class-name="small-padding fixed-width" width="150">
          <template #default="scope">
            <template v-if="activeTabIndex == 0">
              <el-tooltip content="编辑" placement="top">
                <el-button link type="primary" @click="onEdit(scope)">编辑</el-button>
              </el-tooltip>
              <el-tooltip content="提交" placement="top">
                <el-button link type="success" @click="onSubmit(scope)">提交</el-button>
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button link type="danger" @click="onDelete(scope)">删除</el-button>
              </el-tooltip>
            </template>
            <template v-else>
              <el-tooltip content="审核" placement="top">
                <el-button link type="danger" @click="onExamine(scope)">审核</el-button>
              </el-tooltip>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </div>
  </el-card>
  <!-- 新增/编辑 -->
  <editForm v-model="editFormVisible" :rowData="activeItem" @submit="onSubmitForm" />
</template>
<script setup>
import { ref, watch, reactive, toRaw, computed, onMounted, getCurrentInstance } from 'vue';
import editForm from '@/views/storeManage/transferManage/components/editForm.vue';
import { getTransferList } from '@/api/indexComponents';
import { transfer, transferDelete, transferGet, commitAudit } from '@/api/storeManage/transferManage/index';

const { proxy } = getCurrentInstance();

const visible = defineModel();

const props = defineProps({
  rowData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});
const emits = defineEmits(['submit']);

const editFormVisible = ref(false);
const activeIndex = ref(-1);
const tabList = ref([{ title: '待提交' }, { title: '待我审核' }]);
const activeTabIndex = ref(0);
const _rowData = ref({});
const productVisible = ref(false);
const queryParams = ref({
  pageSize: 20,
  pageNum: 1,
  toWarehouseId: null,
  code: ''
});
const total = ref(0);
const tableData = ref([{ id: 1 }]);
const enterWarehouseList = ref([]); // 调入仓库列表
const activeItem = computed(() => {
  return activeIndex.value >= 0 ? tableData.value[activeIndex.value] : {};
});

/**/
onMounted(() => {
  _rowData.value = { ...props.rowData };
});
/*函数*/
function onToggleEditFormTc(visible) {
  editFormVisible.value = visible;
}
function onSubmitForm(obj = {}) {}
// 编辑
function onEdit() {
  onToggleEditFormTc(true);
}

// 审核
function onExamine() {}
// 删除
async function onDelete(scope) {
  const row = scope.row;
  console.log('编辑调拨单:', scope.row);
  await proxy?.$modal.confirm('是否确认删除调拨单号为"' + row?.code + '"的数据项？');
  proxy?.$modal.msgSuccess('删除成功');
  getList();
}
// 获取列表数据
async function getList() {
  loading.value = true;
  try {
    // 构建请求参数
    const reqParams = {
      ...queryParams.value,
      // 根据tab切换设置状态
      status: activeTabIndex.value === 0 ? 0 : 1 // 0: 待提交, 1: 待审核
    };

    // 调用接口
    const res = await getTransferList(reqParams);

    if (res.code === 200) {
      tableData.value = res.data?.rows || [];
      total.value = res.data?.total || 0;
    } else {
      proxy?.$modal.msgError(res.msg || '获取数据失败');
    }
  } catch (error) {
    console.error('获取调拨单列表失败:', error);
    proxy?.$modal.msgError('网络错误，请稍后重试');
  } finally {
    loading.value = false;
  }
}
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
// 切换tab
function onChangeTab(index) {
  activeTabIndex.value = index;
}

function onClose() {
  visible.value = false;
}
async function onSubmit(scope) {
  const row = scope.row;
  await proxy?.$modal.confirm('是否确认提交调拨单号为"' + row?.code + '"的数据项？');
  proxy?.$modal.msgSuccess('提交成功');
  getList();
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
// .justify-end {
//   justify-content: end;
// }
</style>
