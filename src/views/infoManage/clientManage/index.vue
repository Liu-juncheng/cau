<template>
  <div class="view-content">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[16px]">
        <el-card shadow="never">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="客户编号" prop="customerNo">
              <el-input v-model="queryParams.customerNo" placeholder="请输入客户编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户姓名" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入姓名/单位名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户电话" prop="mobile">
              <el-input v-model="queryParams.mobile" placeholder="请输入手机号码" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="客户身份证号" prop="idCardNo">
              <el-input v-model="queryParams.idCardNo" placeholder="请输入身份证号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="钢瓶编号" prop="cylinderNo">
              <el-input v-model="queryParams.cylinderNo" placeholder="请输入钢瓶编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="用途" prop="type">
              <el-select v-model="queryParams.type" placeholder="请选择" clearable @keyup.enter="handleQuery">
                <el-option v-for="dict in gas_usage" :key="dict.value" :label="dict.label" :value="dict.value" />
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
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain icon="Printer" @click="handleBatchPrint('cash')" :disabled="!ids.length">批量打印保证金单</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain icon="Printer" @click="handleBatchPrint('agreement')" :disabled="!ids.length"> 批量打印用户协议 </el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" show-overflow-tooltip :data="customerList" @selection-change="handleSelectionChange" style="height: 100vh" border>
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="客户编号" align="center" prop="customerNo" />
        <el-table-column label="客户姓名" align="center" prop="name" />
        <el-table-column label="用途" align="center" prop="typeLabel" />
        <el-table-column label="客户手机" align="center" prop="mobile" />
        <el-table-column label="身份证号" align="center" prop="idCardNo" />
        <el-table-column label="钢瓶编号" align="center" prop="cylinderNo" />
        <el-table-column label="备注" align="center" prop="remark" />
        <el-table-column label="存留瓶" align="center" prop="remark2" />
        <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="详情" placement="top">
              <el-dropdown placement="bottom" @command="(cmd) => handleCommand(scope.row, cmd)">
                <el-button link>
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="address">配送地址</el-dropdown-item>
                    <el-dropdown-item command="record">定气记录</el-dropdown-item>
                    <el-dropdown-item command="deposit">保证金单</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </el-tooltip>
            <!-- <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['customer:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip> -->
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" :width="dialog.width" append-to-body>
      <!-- 配送地址 -->
      <div v-loading="dialog.loading">
        <template v-if="dialog.type === 'address'">
          <el-form :model="dialog.form" :inline="true" label-width="auto" v-if="dialog.table.list.length">
            <div v-for="item in dialog.table.list" :key="item.id" class="bg-white shadow-sm rounded-lg border border-[#e5e7eb] mb-4 overflow-hidden">
              <!-- 顶部地址栏 -->
              <el-row :gutter="20" type="flex" align="middle" class="p-4 bg-[#f9fafb] border-b border-[#e5e7eb] flex justify-between">
                <div class="text-base font-medium text-[#374151]">
                  {{ item.addressDetail + (item?.houseNumber ? ' 门牌号:' + item.houseNumber : '') }}
                </div>
                <!-- <div class="text-base font-medium text-[#374151]">关联</div> -->
              </el-row>

              <!-- 居民（个人用户） gasUsage === 1 -->
              <div v-if="item.gasUsage === 1" class="pl-[50px] py-3 border-l-4 border-[#3b82f6] bg-[#fdfefe]">
                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">市区街道: </span>
                    <span class="text-[#6b7280]"> {{ item.cityName }} {{ item.districtName }} {{ item.streetName }} </span>
                  </el-col>

                  <el-col :span="8">
                    <template>
                      <span class="font-medium text-[#374151]">户主姓名: </span>
                      <span class="text-[#6b7280]">{{ item.householderName }}</span>
                    </template>
                  </el-col>

                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">联系电话: </span>
                    <span class="text-[#6b7280]">{{ item.contactMobile || '-' }}</span>
                  </el-col>
                </el-row>

                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">用途: </span>
                    <span class="text-[#6b7280]">{{ item.gasUsageName }}</span>
                  </el-col>

                  <el-col :span="8">
                    <template>
                      <span class="font-medium text-[#374151]">身份证号: </span>
                      <span class="text-[#6b7280]">{{ item.idCardNo }}</span>
                    </template>
                  </el-col>

                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">用户协议: </span>
                    <el-button type="primary" link @click="previewContract(item)">查看</el-button>
                  </el-col>
                </el-row>
              </div>

              <!-- 非居民（企业/单位） -->
              <div v-else class="pl-[50px] py-3 border-l-4 border-[#10b981] bg-[#fdfefe]">
                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">单位名称: </span>
                    <span class="text-[#6b7280]">{{ item.companyName }}</span>
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">单位代码: </span>
                    <span class="text-[#6b7280]">{{ item.creditCode }}</span>
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">法人姓名: </span>
                    <span class="text-[#6b7280]">{{ item.legalPersonName }}</span>
                  </el-col>
                </el-row>

                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">法人身份证: </span>
                    <span class="text-[#6b7280]">{{ item.idCardNo }}</span>
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">法人联系电话: </span>
                    <span class="text-[#6b7280]">{{ item.contactMobile }}</span>
                  </el-col>
                  <el-col :span="8">
                    <div class="flex items-center">
                      <span class="font-medium text-[#374151]">营业执照:</span>
                      <el-image
                        v-if="item.businessLicenseUrl"
                        :src="item.businessLicenseUrl"
                        :preview-src-list="[item.businessLicenseUrl]"
                        style="width: 40px; height: 40px; margin-left: 8px"
                        fit="cover"
                      />
                      <span v-else class="text-[#6b7280]">-</span>
                    </div>
                  </el-col>
                </el-row>

                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">市区街道: </span>
                    <span class="text-[#6b7280]"> {{ item.cityName }} {{ item.districtName }} {{ item.streetName }} </span>
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">楼层: </span>
                    <span class="text-[#6b7280]">{{ item.floor }}</span>
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">用途: </span>
                    <span class="text-[#6b7280]">{{ item.gasUsageName }}</span>
                  </el-col>
                </el-row>

                <el-row :gutter="20" type="flex" align="middle" class="mb-3 text-sm text-[#4b5563]">
                  <el-col :span="8">
                    <!-- <span class="font-medium text-[#374151]">户主姓名: </span>
                    <span class="text-[#6b7280]">{{ item.householderName }}</span> -->
                  </el-col>

                  <el-col :span="8">
                    <!-- <span class="font-medium text-[#374151]">户主身份证号: </span>
                    <span class="text-[#6b7280]">{{ item.bindCustomerIdCard }}</span> -->
                  </el-col>
                  <el-col :span="8">
                    <span class="font-medium text-[#374151]">用户协议: </span>
                    <el-button type="primary" link @click="previewContract(item)">查看</el-button>
                  </el-col>
                </el-row>
              </div>
            </div>
          </el-form>
          <el-empty v-else description="暂无数据" />
        </template>

        <!-- 定气记录 -->
        <template v-else-if="dialog.type === 'record'">
          <el-form :model="dialog.form" :inline="true" label-width="auto">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="客户编号: ">
                  <span class="text-[#409EFF]">{{ currentRow.customerNo }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="客户姓名: ">
                  <span class="text-[#409EFF]">{{ currentRow.name }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="客户手机: ">
                  <span class="text-[#409EFF]">{{ currentRow.mobile }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="身份证号码: ">
                  <span class="text-[#409EFF]">{{ currentRow.idCardNo }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
          <el-table v-loading="dialog.loading" :data="dialog.table.list" ref="tableRef" style="width: 100%" row-key="id">
            <el-table-column type="index" label="序号" align="center" width="80" />
            <el-table-column label="订单号" align="center" prop="code" min-width="120" />
            <el-table-column label="下单日期" align="center" prop="orderTime" min-width="100" />
            <el-table-column label="完成时间" align="center" prop="completedTime" min-width="100" />
            <el-table-column label="商品名称" align="center" min-width="120">
              <template #default="{ row }">
                {{ row.slaves?.map((s: any) => s.spuName).join(', ') || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="规格" align="center" min-width="100">
              <template #default="{ row }">
                {{ row.slaves?.map((s: any) => s.skuName).join(', ') || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="供应商" align="center" min-width="120">
              <template #default="{ row }">
                {{ row.slaves?.map((s: any) => s.supplierName).join(', ') || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="送气工" align="center" prop="courierName" min-width="100" />
            <el-table-column label="送气工电话" align="center" prop="courierPhone" min-width="120" />
            <el-table-column label="所属区域" align="center" min-width="150">
              <template #default="{ row }">
                {{ [row.cityName, row.districtName, row.streetName].filter(Boolean).join(' ') || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="配送供应站" align="center" prop="shopName" min-width="120" />
            <el-table-column label="状态" align="center" min-width="80">
              <template #default="{ row }">
                <el-tag :type="getOrderStatusType(row.status)">{{ getOrderStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="地址" align="center" prop="address" min-width="180" />
          </el-table>
          <div class="pagination">
            <pagination
              v-show="dialog.table.total > 0"
              :total="dialog.table.total"
              v-model:page="dialog.table.pageNum"
              v-model:limit="dialog.table.pageSize"
              @pagination="loadDialogList"
            />
          </div>
        </template>

        <!--  保证金-->
        <template v-else>
          <el-table v-loading="dialog.loading" :data="dialog.table.list" ref="tableRef" style="width: 100%" row-key="id">
            <el-table-column type="index" label="序号" align="center" width="80" />
            <el-table-column label="签约日期" align="center" prop="validityStartTime" min-width="120">
              <template #default="{ row }">
                {{ row.validityStartTime || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="钢瓶数量" align="center" min-width="150">
              <template #default="{ row }">
                <div v-if="row.qtyYsp355 > 0">YSP35: {{ row.qtyYsp355 }}个</div>
                <div v-if="row.qtyYsp118 > 0">YSP118: {{ row.qtyYsp118 }}个</div>
              </template>
            </el-table-column>
            <el-table-column label="有效期" align="center" min-width="200">
              <template #default="{ row }">
                <span v-if="row.validityStartTime && row.validityEndTime"> {{ row.validityStartTime }} 至 {{ row.validityEndTime }} </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" min-width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'">
                  {{ row.status === 1 ? '正常' : '已退' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="left" min-width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="previewContract(row)">查看</el-button>
                <el-button v-if="row.status === 1 && row.payStatus === 1" link type="primary" @click="handleReturnBottle(row)">发起退瓶</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination">
            <pagination
              v-show="dialog.table.total > 0"
              :total="dialog.table.total"
              v-model:page="dialog.table.pageNum"
              v-model:limit="dialog.table.pageSize"
              @pagination="loadDialogList"
            />
          </div>
        </template>
      </div>

      <template #footer>
        <el-button @click="dialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 指派人员弹窗 -->
    <el-dialog title="指派人员" v-model="assignDialog.visible" width="500px" append-to-body>
      <el-form ref="assignFormRef" :model="assignDialog" label-width="100px">
        <el-form-item label="指派人员" prop="userId" :rules="[{ required: true, message: '请选择指派人员', trigger: 'change' }]">
          <el-select v-model="assignDialog.userId" placeholder="请选择人员" filterable style="width: 100%">
            <el-option v-for="worker in workerList" :key="worker.id" :label="`${worker.name}`" :value="worker.userId">
              <span>{{ worker.name }}</span>
              <span style="color: #8492a6; font-size: 13px; margin-left: 8px">{{ worker.mobile }}</span>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="assignDialog.loading" @click="handleAssignSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 预览 -->
    <PrintPreview ref="previewRef" />
  </div>
</template>

<script setup name="Customer" lang="ts">
import { PDFDocument } from 'pdf-lib';
import moment from 'moment';
import {
  getCustomer,
  customerDetail,
  customerDelete,
  customerAdd,
  customerUpdate,
  getAccount,
  getDeposit,
  bottleReturn,
  getContracts
} from '@/api/infoManage/clientManage/index';

import { assignWorkOrder, getWorkOrderList, queryContracts } from '@/api/infoManage/workOrderManage/index';
import { workOrderVO, workOrderQuery } from '@/api/infoManage/workOrderManage/types';
import { CustomerForm, CustomerQuery, CustomerVO, BizBottleDepositOrderVO } from '@/api/infoManage/clientManage/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { order_goods_status, order_status, gas_usage } = toRefs(proxy?.useDict('order_goods_status', 'order_status', 'gas_usage'));
import { getOrderList } from '@/api/infoManage/orderManage/index';
import { listWorkerArea } from '@/api/system/workerAreaDivision/index';
import { workerAreaVO, workerAreaQuery } from '@/api/system/workerAreaDivision/types';
import { useBatchPdfPrint } from '@/hooks/useBatchPdfPrint';

const customerList = ref<CustomerVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const activeName = ref('first');
const currentRow = ref<CustomerVO>({} as CustomerVO);
const multipleSelection = ref<CustomerVO[]>([]);
const printData = ref<any>([]);
const workerList = ref<workerAreaVO[]>([]);
const queryFormRef = ref<ElFormInstance>();
const customerFormRef = ref<ElFormInstance>();
const assignFormRef = ref<ElFormInstance>();

const { batchPrint } = useBatchPdfPrint({
  getDeposit,
  getAccount,
  getContracts,
  multipleSelection,
  modal: proxy?.$modal
});

const initFormData: CustomerForm = {
  customerNo: '',
  name: '',
  type: 1,
  mobile: '',
  userId: '',
  deliveryAddress: '',
  idCardNo: '',
  cylinderNo: '',
  landlinePhone: '',
  employer: '',
  employerCode: '',
  unitCode: '',
  legalPerson: '',
  legalIdCard: '',
  legalMobile: '',
  businessLicenseUrl: '',
  shopId: 0,
  status: 0,
  certificateAddress: '',
  remark: ''
};

const dialog = reactive<DialogConfig<CustomerForm>>({
  visible: false,
  loading: false,
  type: '',
  title: '',
  width: '60%',
  form: { ...initFormData },
  table: {
    list: [],
    total: 0,
    pageNum: 1,
    pageSize: 30
  }
});

// 指派人员弹窗
const assignDialog = reactive({
  visible: false,
  loading: false,
  userId: '',
  workOrderId: null
});

const data = reactive<PageData<CustomerForm, CustomerQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 30,
    customerNo: '',
    name: '',
    mobile: '',
    idCardNo: '',
    cylinderNo: '',
    certificateAddress: '',
    businessLicenseUrl: '',
    status: '',
    shopId: undefined
  },
  rules: {
    customerNo: [{ required: true, message: '客户编号不能为空', trigger: 'blur' }],
    name: [{ required: true, message: '姓名/单位名称不能为空', trigger: 'blur' }],
    mobile: [{ required: true, message: '手机号码不能为空', trigger: 'blur' }],
    idCardNo: [{ required: true, message: '身份证号不能为空', trigger: 'blur' }],
    cylinderNo: [{ required: true, message: '钢瓶编号不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询客户列表 */
const getList = async () => {
  loading.value = true;
  const res = await getCustomer(queryParams.value);
  customerList.value = res.rows || [];
  total.value = res.total || 0;
  loading.value = false;
};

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

// 多选框选中数据
const handleSelectionChange = (selection: CustomerVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
  multipleSelection.value = selection || [];
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加客户';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: CustomerVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await customerDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改客户';
};

/** 提交按钮 */
const submitForm = () => {
  customerFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.id) {
        await customerUpdate(form.value);
      } else {
        await customerAdd(form.value);
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: CustomerVO) => {
  const id = row.id || ids.value;
  proxy?.$modal.confirm('是否确认删除客户编号为"' + id + '"的数据项?').then(async () => {
    await customerDelete(id);
    await getList();
    proxy?.$modal.msgSuccess('删除成功');
  });
};

/** 导出按钮操作 */
const handleExport = () => {
  const fileName = `客户列表-${moment().format('YYYY-MM-DD')}.xlsx`;
  proxy?.download('/biz/customer/export', { ids: ids.value ? ids.value : [] }, fileName, true);
};

const loadDialogList = async () => {
  dialog.loading = true;
  if (dialog.type === 'record' && currentRow.value.userId) {
    const recordParams = { userId: currentRow.value.userId, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize };
    const recordRes = await getOrderList(recordParams);
    dialog.table.list = recordRes.rows || [];
    dialog.table.total = recordRes.total || 0;
  } else if (dialog.type === 'deposit' && currentRow.value.id) {
    const depositParams = { customerId: currentRow.value.id, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize };
    const depositRes = await getDeposit(depositParams);
    dialog.table.list = depositRes.rows || [];
    dialog.table.total = depositRes.total || 0;
  }

  dialog.loading = false;
};

/** 获取订单状态文本 */
const getOrderStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    1: '下单',
    2: '派单',
    3: '已完成',
    4: '已取消'
  };
  return statusMap[status] || '-';
};

/** 获取订单状态标签类型 */
const getOrderStatusType = (status: number) => {
  const typeMap: Record<number, string> = {
    1: 'info',
    2: 'warning',
    3: 'success',
    4: 'danger'
  };
  return typeMap[status] || 'info';
};

const handleCommand = async (row: CustomerVO, command: string) => {
  console.log('row---', row);
  dialog.visible = true;
  dialog.loading = true;
  switch (command) {
    case 'address':
      dialog.title = '配送地址';
      dialog.type = 'address';
      const accountRes = await getAccount({ customerId: row.id, status: 1 });
      if (accountRes.rows) {
        dialog.table.list = accountRes.rows;
        console.log('配送地址分页返回', accountRes.rows);
        dialog.loading = false;
      }
      break;
    case 'record':
      currentRow.value = row;
      dialog.title = '定气记录';
      dialog.type = 'record';
      dialog.table.pageNum = 1;
      const recordParams = { userId: row.userId, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize };
      const recordRes = await getOrderList(recordParams);
      dialog.table.list = recordRes.rows || [];
      dialog.table.total = recordRes.total || 0;
      dialog.loading = false;
      break;
    case 'deposit':
      currentRow.value = row;
      dialog.title = '保证金单';
      dialog.type = 'deposit';
      dialog.table.pageNum = 1;
      const depositParams = { customerId: row.id, pageNum: dialog.table.pageNum, pageSize: dialog.table.pageSize };
      const depositRes = await getDeposit(depositParams);
      dialog.table.list = depositRes.rows || [];
      dialog.table.total = depositRes.total || 0;
      dialog.loading = false;
      break;
  }
};

const handleReturnBottle = async (row: BizBottleDepositOrderVO) => {
  await proxy?.$modal.confirm('是请核对人员信息及相关记录、单据，是否确认就当前保证金发起退瓶？');
  try {
    //发起退瓶工单
    const params = {
      customerId: row.customerId,
      depositOrderId: row.id,
      gasAccountId: row.gasAccountId
    };
    await bottleReturn(params);

    // 获取退瓶的工单
    const workerParams = {
      orderType: 'bottle_return',
      status: '0',
      customerName: row.payerName
    };
    const workerOrderList = await getWorkOrderList(workerParams);
    console.log('list-工单返回列表', workerOrderList);
    //根据退瓶工单,获取对应的门店下人员
    if (workerOrderList.rows && workerOrderList.rows.length) {
      const bottleReturnOrder = workerOrderList.rows.map((item) => {
        return {
          workOrderId: item.workOrder.id,
          shopId: item.bottleReturn.shopId
        };
      });
      //获取最新的退瓶工单id,用于指派
      assignDialog.workOrderId = bottleReturnOrder[0].workOrderId;
      // 加载人员列表
      const workerUserParams: workerAreaQuery = {
        shopId: row.shopId,
        status: 0
      };
      const workerRes = await listWorkerArea(workerUserParams);
      // 只获取在职人员
      workerList.value = workerRes.rows || [];
      console.log('获取对应的人员列表', workerList.value);
      assignDialog.visible = true;
    }
  } catch (error) {
    console.error('获取人员列表失败:', error);
  }
};

/** 提交指派 */
const handleAssignSubmit = async () => {
  assignFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      assignDialog.loading = true;
      try {
        const params = {
          workOrderId: assignDialog.workOrderId,
          handlerId: assignDialog.userId
        };
        await assignWorkOrder(params as any);
        proxy?.$modal.msgSuccess('指派成功');
        assignDialog.visible = false;
        // 重新加载保证金列表
        await loadDialogList();
      } catch (error) {
        console.error('指派失败:', error);
      } finally {
        assignDialog.loading = false;
      }
    }
  });
};

const base64ToUint8Array = (base64) => {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const mergeBase64Pdfs = async (pdfList) => {
  const mergedPdf = await PDFDocument.create();
  for (const item of pdfList) {
    if (!item.data) continue;
    const pdfBytes = base64ToUint8Array(item.data);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
  }
  const mergedBytes = await mergedPdf.save();
  return new Blob([mergedBytes], { type: 'application/pdf' });
};

/*批量打印
 */
const handleBatchPrint = async (type: string) => {
  loading.value = true;
  type === 'cash' ? batchPrint('cash') : batchPrint('agreement');
  loading.value = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  customerFormRef.value?.clearValidate();
};

const previewContract = async (item) => {
  if (!item.contractNo) {
    proxy?.$modal.msgWarning('暂无合同信息');
    return;
  }
  const res = await queryContracts(item.contractNo || '');
  console.log('合同详情返回-', res.data);
  const previewUrl = res.data.data?.previewUrl ?? '';
  window.open(previewUrl, '_blank');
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
:deep(.long-label) {
  .el-form-item__label {
    line-height: 20px;
  }
}
</style>
