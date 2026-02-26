<template>
  <div class="view-container">
    <div class="content-head">
      <div class="head-title">
        <div class="icon">
          <img :src="wkIcon" alt="" />
        </div>
        <div class="title">工作台</div>
      </div>
    </div>

    <div class="content-nav">
      <SplitTitle title="常用功能" />
      <div class="nav-list">
        <div v-for="(item, index) in navList" :key="index" class="nav-item" @click="handleNavClick(item.path)">
          <div class="nav-icon">
            <img :src="item.icon" alt="" />
          </div>
          <div class="nav-title">{{ item.title }}</div>
        </div>
      </div>
    </div>
    <div class="content-main">
      <div class="content-left" v-loading="cardLoading">
        <div class="content-item">
          <SplitTitle title="工单" />
          <div class="work-content" v-for="(item, index) in workList" :key="index">
            <div class="work-item" @click="handleWorkItemClick(item)">
              <div class="work-left">
                <div class="work-icon">
                  <img :src="item.icon" alt="" />
                </div>
                <div class="work-name">{{ item.title }}</div>
              </div>

              <div class="work-right">
                <div class="work-sum">{{ item.sum }}</div>
                <div class="work-icon">
                  <el-icon><ArrowRight /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-item">
          <SplitTitle title="仓库" />
          <div class="ware-head">
            <div class="ware-title">待提交</div>
            <div class="ware-title">待我审核</div>
          </div>
          <div class="ware-content">
            <div class="ware-item" v-for="(item, index) in wareList" :key="index" @click="handleWareItemClick(item)">
              <div class="ware-left">
                <div class="ware-title">{{ item.title }}</div>
              </div>
              <div class="ware-mid">
                <div class="ware-con" v-for="(num, i) in item.values" :key="i">
                  {{ num }}
                </div>
              </div>

              <div class="ware-right">
                <div class="ware-icon">
                  <el-icon><ArrowRight /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-item">
          <div class="footer-content">
            <div class="footer-item" v-for="(item, index) in footerList" :key="index" @click="handleFooterItemClick(item)">
              <div class="footer-top">
                <SplitTitle :title="item.title" showRight>
                  <template #right>
                    <div class="right-icon">
                      <el-icon><ArrowRight /></el-icon>
                    </div>
                  </template>
                </SplitTitle>
              </div>

              <div class="footer-mid">{{ item.midSum }}</div>
              <div class="footer-bot">{{ item.bot }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="content-right" v-loading="loading">
        <template v-if="componentId">
          <component :is="componentId" :componentData="componentData"></component>
        </template>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ref, reactive, toRefs, getCurrentInstance } from 'vue';
import { type Component, shallowRef } from 'vue';
import wkIcon from '@/assets/icons/svg/wk_icon.svg';
import dzpIcon from '@/assets/icons/svg/dzp_icon.svg';
import dclIcon from '@/assets/icons/svg/dcl_icon.svg';
import dwclIcon from '@/assets/icons/svg/dwcl_icon.svg';
import ddIcon from '@/assets/icons/svg/dd_icon.svg';
import spIcon from '@/assets/icons/svg/sp_icon.svg';
import gdIcon from '@/assets/icons/svg/gd_icon.svg';
import tsIcon from '@/assets/icons/svg/ts_icon.svg';
import kpIcon from '@/assets/icons/svg/kp_icon.svg';
import rkIcon from '@/assets/icons/svg/rk_icon.svg';
import ckIcon from '@/assets/icons/svg/ck_icon.svg';
import pkIcon from '@/assets/icons/svg/pk_icon.svg';
import cgIcon from '@/assets/icons/svg/cg_icon.svg';

import { getWorkOrderList } from '@/api/infoManage/workOrderManage/index';
import { useUserStore } from '@/store/modules/user';
import { getPurchaseOrderList } from '@/api/storeManage/purchaseManage';
import { getStock } from '@/api/storeManage/stockManage/index';
import { getDelivery } from '@/api/storeManage/deliveryManage';
import { getTakeStock } from '@/api/storeManage/takeStockManage';
import { getComplaintList } from '@/api/infoManage/complaintManage';
import { getInvoiceList } from '@/api/infoManage/invoiceManage';
import { transfer } from '@/api/storeManage/transferManage/index';
import transferPage from '@/views/storeManage/transferManage/index.vue';
import workPage from '@/views/infoManage/workOrderManage/index.vue';
import purchasePage from '@/views/storeManage/purchaseManage/index.vue';
import stockPage from '@/views/storeManage/stockManage/index.vue';
import deliveryPage from '@/views/storeManage/deliveryManage/index.vue';
import takeStockPage from '@/views/storeManage/takeStockManage/index.vue';
import complaintPage from '@/views/infoManage/complaintManage/index.vue';
import invoicePage from '@/views/infoManage/invoiceManage/index.vue';

const userStore = useUserStore();
const userId = ref(userStore.userId);
const router = useRouter();

//ref深度响应式,shallowRef浅响应式(顶层),markRaw为非响应式
const componentId = shallowRef<Component | null>(workPage);
const componentData = ref<Record<string, any>>({
  from: 'index',
  queryParams: {}
});

const navList = [
  {
    title: '订单管理',
    icon: ddIcon,
    path: '/infoManage/orderManage'
  },
  {
    title: '商品管理',
    icon: spIcon,
    path: '/infoManage/goodsManage'
  },
  {
    title: '工单管理',
    icon: gdIcon,
    path: '/infoManage/workOrderManage'
  },
  {
    title: '投诉处理',
    icon: tsIcon,
    path: '/infoManage/complaintManage'
  },
  {
    title: '开票管理',
    icon: kpIcon,
    path: '/infoManage/invoiceManage'
  },
  {
    title: '入库管理',
    icon: rkIcon,
    path: '/storeManage/stockManage'
  },
  {
    title: '出库管理',
    icon: ckIcon,
    path: '/storeManage/deliveryManage'
  },
  {
    title: '盘库管理',
    icon: pkIcon,
    path: '/storeManage/takeStockManage'
  },
  {
    title: '采购管理',
    icon: cgIcon,
    path: '/storeManage/purchaseManage'
  }
];

const statistics = reactive({
  workOrder: {
    waitAssign: 0,
    waitProcess: 0,
    waitMyProcess: 0
  },
  warehouse: {
    purchase: { waitSubmit: 0, waitAudit: 0 },
    stock: { waitSubmit: 0, waitAudit: 0 },
    delivery: { waitSubmit: 0, waitAudit: 0 },
    takeStock: { waitAudit: 0 }
  },
  other: {
    complaint: 0,
    invoice: 0
  },
  transfer: {
    waitSubmit: 0,
    waitAudit: 0
  }
});

const workList = computed(() => [
  { icon: dzpIcon, title: '待指派', sum: statistics.workOrder.waitAssign, type: 'waitAssign' },
  { icon: dclIcon, title: '待处理', sum: statistics.workOrder.waitProcess, type: 'waitProcess' },
  { icon: dwclIcon, title: '其中待我处理', sum: statistics.workOrder.waitMyProcess, type: 'waitMyProcess' }
]);

const wareList = computed(() => [
  { title: '采购', values: [statistics.warehouse.purchase.waitSubmit, statistics.warehouse.purchase.waitAudit], type: 'purchase' },
  { title: '入库', values: [statistics.warehouse.stock.waitSubmit, statistics.warehouse.stock.waitAudit], type: 'stock' },
  { title: '出库', values: [statistics.warehouse.delivery.waitSubmit, statistics.warehouse.delivery.waitAudit], type: 'delivery' },
  { title: '盘库', values: ['-', statistics.warehouse.takeStock.waitAudit], type: 'takeStock' },
  { title: '调拨', values: [statistics.transfer.waitSubmit, statistics.transfer.waitAudit], type: 'transfer' }
]);

const footerList = computed(() => [
  { title: '投诉', midSum: statistics.other.complaint, bot: '未回复', type: 'complaint' },
  { title: '开票', midSum: statistics.other.invoice, bot: '未开票', type: 'invoice' }
]);

const handleNavClick = (path: string) => {
  router.push(path);
};
const cardLoading = ref(true);
const loading = ref(true);

// 初始化加载数据
onMounted(async () => {
  console.log(componentId.value);
  console.log(process.env.NODE_ENV, import.meta.env.VITE_APP_BASE_URL);
  await getStatistics();
});

const getStatistics = async () => {
  try {
    cardLoading.value = true;
    const promises = [
      getWorkOrderList({ status: '0' }),
      getWorkOrderList({ status: '1' }),
      getWorkOrderList({ status: '1', handlerId: userId.value }),
      getPurchaseOrderList({ status: '0' }),
      getPurchaseOrderList({ pendingMyApproval: true }),
      getStock({ status: '0' }),
      getStock({ status: '1', pendingMyApproval: true }),
      getDelivery({ status: '0' }),
      getDelivery({ pendingMyApproval: true }),
      getTakeStock({ pendingMyApproval: true }),
      getComplaintList({ replyStatus: 0 }),
      getInvoiceList({ status: false }),
      transfer({ status: 0 }),
      transfer({ status: 1, pendingMyApproval: true })
    ];

    const results = await Promise.all(promises);
    //工单
    if (results[0]) statistics.workOrder.waitAssign = results[0].total;
    if (results[1]) statistics.workOrder.waitProcess = results[1].total;
    if (results[2]) statistics.workOrder.waitMyProcess = results[2].total;
    console.log('待我处理的工单', results[2].total);
    //采购
    if (results[3]) statistics.warehouse.purchase.waitSubmit = results[3].total;
    if (results[4]) statistics.warehouse.purchase.waitAudit = results[4].total;
    //入库
    if (results[5]) statistics.warehouse.stock.waitSubmit = results[5].total;
    if (results[6]) statistics.warehouse.stock.waitAudit = results[6].total;
    //出库
    if (results[7]) statistics.warehouse.delivery.waitSubmit = results[7].total;
    if (results[8]) statistics.warehouse.delivery.waitAudit = results[8].total;
    //盘库
    if (results[9]) statistics.warehouse.takeStock.waitAudit = results[9].total;
    //投诉,开票
    if (results[10]) statistics.other.complaint = results[10].total;
    if (results[11]) statistics.other.invoice = results[11].total;
    // 调拨
    if (results[12]) statistics.transfer.waitSubmit = results[12].total;
    if (results[13]) statistics.transfer.waitAudit = results[13].total;
    cardLoading.value = false;
  } catch (e) {
    console.error('加载失败', e);
  } finally {
    cardLoading.value = false;
    loading.value = false;
  }
};
const handleWorkItemClick = (item: any) => {
  loading.value = true;
  componentData.value.queryParams = {};
  switch (item.type) {
    case 'waitAssign':
      componentData.value.queryParams = { status: '0', handlerId: '' };
      loading.value = false;
      break;
    case 'waitProcess':
      componentData.value.queryParams = { status: '1', handlerId: '' };
      loading.value = false;
      break;
    case 'waitMyProcess':
      componentData.value.queryParams = {
        status: '1',
        handlerId: userId.value
      };
      loading.value = false;
      break;
    default:
      break;
  }
  componentId.value = workPage;
};

const handleWareItemClick = (item: any) => {
  loading.value = true;
  componentId.value = null;
  componentData.value.queryParams = {};
  switch (item.type) {
    case 'purchase':
      componentId.value = purchasePage;
      break;
    case 'stock':
      componentId.value = stockPage;
      break;
    case 'delivery':
      componentId.value = deliveryPage;
      break;

    case 'takeStock':
      componentId.value = takeStockPage;
      componentData.value.queryParams = {
        pendingMyApproval: true
      };
      break;
    case 'transfer':
      componentId.value = transferPage;
      break;
    default:
      break;
  }
  loading.value = false;
};

const handleFooterItemClick = (item: any) => {
  loading.value = true;
  componentId.value = null;
  componentData.value.queryParams = {};
  if (item.type === 'complaint') {
    componentId.value = complaintPage;
    componentData.value.queryParams = {
      replyStatus: '0'
    };
  } else {
    componentId.value = invoicePage;
    componentData.value.queryParams = {
      status: false
    };
  }
  loading.value = false;
};
</script>
<style scoped lang="scss">
.view-container {
  padding: 16px;
  background-color: #f5f7fa;
  height: 100%;
  .content-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding: 14px;
    .head-title {
      font-size: 24px;
      display: flex;
      justify-content: center;
      align-items: center;
      .icon {
        padding-right: 8px;
        img {
          display: block;
        }
      }
      .title {
        font-weight: bold;
        font-size: 20px;
        color: #30343a;
      }
    }
  }

  .content-nav {
    margin-top: 16px;
    padding: 16px;
    width: 100%;
    background: #fff;

    .nav-list {
      display: flex;
      justify-content: space-between;
      padding-top: 16px;
      .nav-item {
        display: flex;
        align-items: center;
        padding: 8px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s ease;
        &:hover {
          border-color: #0d6acb;
          box-shadow: 0 2px 8px rgba(13, 106, 203, 0.1);
        }
        &:first-child {
          padding-left: 0;
        }

        .nav-icon {
          margin-right: 4px;
          flex-shrink: 0;
          img {
            display: block;
            width: 54px;
            height: 54px;
          }
        }

        .nav-title {
          font-weight: bold;
          font-size: 14px;
          color: #30343a;
          font-family: AlibabaPuHuiTi_2_85_Bold;
        }
      }
    }
  }

  .content-main {
    display: flex;
    margin-top: 16px;
    height: 100%;
    .content-left {
      padding: 16px;
      min-width: 260px;
      background: #fff;
      margin-right: 16px;
      .content-item {
        padding-bottom: 16px;
        .work-content {
          .work-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px;
            .work-left {
              display: flex;
              justify-content: space-between;
              align-items: center;
              .work-icon {
                padding-right: 8px;
                img {
                  display: block;
                }
              }
              .work-name {
                font-size: 14px;
                color: #333333;
              }
            }
            .work-right {
              display: flex;
              .work-sum {
                padding-right: 8px;
                font-size: 16px;
                font-weight: bold;
                color: #0d6acb;
              }
              .work-icon {
                padding-right: 8px;
                img {
                  display: block;
                }
              }
            }

            &:hover {
              cursor: pointer;
              background: #ddeafd;
              color: #0d6acb;
            }
          }
        }
        .ware-head {
          display: flex;
          justify-content: center;
          align-items: center;
          padding-top: 16px;
          .ware-title {
            font-size: 14px;
            color: #333333;
          }
          .ware-title:first-child {
            padding-right: 20px;
          }
        }

        .ware-content {
          .ware-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            cursor: pointer;
            .ware-left {
              display: flex;
              justify-content: space-between;
              align-items: center;
              .ware-title {
                font-size: 14px;
                color: #333333;
              }
            }
            .ware-mid {
              flex: 1;
              height: 44px;
              margin: 0 16px;
              display: flex;
              align-items: center;
              justify-content: space-around;
              background: #f8fbfe;
              &:hover {
                background: #ddeafd;
                color: #0d6acb;
              }
            }
            .ware-right {
              display: flex;
              .ware-icon {
                padding-right: 8px;
                img {
                  display: block;
                }
              }
            }
          }
        }
        .footer-content {
          display: flex;
          justify-content: space-between;
          gap: 42px;

          .footer-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-content: center;
            .footer-mid {
              text-align: center;
              font-size: 16px;
              font-weight: bold;
              color: #0d6acb;
              padding: 32px 0;
            }
            .footer-bot {
              text-align: center;
              font-family: SourceHanSansCN, SourceHanSansCN;
              font-size: 14px;
              color: #333333;
            }
            &:hover {
              cursor: pointer;
              background: #ddeafd;
              color: #0d6acb;
            }
          }
        }
      }
    }
    .content-right {
      flex: 1;
      overflow: auto;
    }
  }
}
</style>
