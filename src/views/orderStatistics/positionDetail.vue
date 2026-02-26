<template>
  <div class="view-container">
    <div class="content-head">
      <div class="head-title">
        <div class="icon">
          <img :src="wkIcon" alt="" />
        </div>
        <div class="title">点位地图</div>
      </div>
    </div>
    <div class="content-main">
      <!-- 左侧内容 -->
      <div class="content-left">
        <!-- 统计卡片 -->
        <div class="stats-cards">
          <div class="stat-card card-total">
            <div class="card-top">
              <img :src="workerSumIcon" class="card-icon" alt="" />
              <div class="card-title">总数</div>
            </div>
            <div class="card-count total-count">{{ totalCount }}</div>
          </div>
          <div class="stat-card card-online">
            <div class="card-top">
              <img :src="workerLineIcon" class="card-icon" alt="" />
              <div class="card-title">在线</div>
            </div>
            <div class="card-count online-count">{{ onlineCount }}</div>
          </div>
          <div class="stat-card card-offline">
            <div class="card-top">
              <img :src="workerUnlineIcon" class="card-icon" alt="" />
              <div class="card-title">离线</div>
            </div>
            <div class="card-count offline-count">{{ offlineCount }}</div>
          </div>
        </div>

        <!-- 搜索和表格 -->
        <div class="table-section">
          <div class="search-box">
            <el-input
              v-model="queryParams.searchText"
              placeholder="请输入送气工或供应站名称"
              clearable
              @clear="handleQuery"
              @input="handleQuery"
              style="width: 100%"
            >
              <template #suffix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>

          <el-table v-loading="loading" :data="workerList" show-overflow-tooltip>
            <el-table-column label="序号" type="index" width="60" align="center" />
            <el-table-column label="姓名" prop="name" align="left" />
            <el-table-column label="供应站" prop="shopName" align="left">
              <template #default="{ row }">
                {{ row.shopName || '未分配' }}
              </template>
            </el-table-column>
            <el-table-column label="定位" align="center" width="auto">
              <template #default="{ row }">
                <img :src="pathIcon" class="location-icon" @click="handleLocationClick(row)" alt="定位" />
              </template>
            </el-table-column>
          </el-table>

          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            layout="prev, pager, next"
            :pagerCount="5"
            @pagination="getList"
          />
        </div>
      </div>

      <!-- 右侧地图 -->
      <div class="content-right">
        <AMap
          ref="AMapRef"
          :showTool="false"
          height="100%"
          :showTrack="isTrackMode"
          :trackData="trackData"
          @showPanel="handleShowPanel"
          @closeTrack="handleCloseTrack"
          @searchTrack="handleSearchTrack"
        />
        <!-- 工人详情卡片 -->
        <div v-if="selectedWorker" class="worker-detail-card">
          <el-icon style="width: 100%; justify-content: end; cursor: pointer" @click="closeWorkerDetail">
            <Close />
          </el-icon>
          <div class="card-header">
            <div class="worker-info">
              <div class="worker-icon">
                <img :src="workerPsIcon" alt="" />
              </div>
              <div class="worker-text">
                <div class="worker-name">{{ selectedWorker.name }}</div>
                <div class="worker-station">{{ selectedWorker.shopName || '未分配供应站' }}</div>
              </div>
            </div>
            <div class="card-actions">
              <el-button round style="color: #409eff; border-color: #409eff" @click="handleOpenTrack">轨迹回放</el-button>
            </div>
          </div>
          <div class="card-body">
            <div class="stat-grid">
              <div v-for="item in statsConfig" :key="item.key" class="stat-item">
                <div class="stat-label">{{ item.label }}</div>
                <div class="stat-value">{{ item.prefix || '' }}{{ courierStats[item.key] ?? 0 }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Search } from '@element-plus/icons-vue';
import AMap from '@/components/AMap/index.vue';
import { listWorkerPosition, getWorkerPosition, getWorkerArea, listWorkerTrack } from '@/api/system/workerAreaDivision';
import { workerMonitorDevices } from '@/api/securityControl/videoSupervision';
import { getCourierMapSummary } from '@/api/orderStatistics/index';
import { CourierSummeryVo } from '@/api/orderStatistics/types';
import type { workerAreaQuery, workerAreaVO } from '@/api/system/workerAreaDivision/types';
import { ElMessage } from 'element-plus';

// 图标导入
import wkIcon from '@/assets/icons/svg/wk_icon.svg';
import workerSumIcon from '@/assets/icons/svg/worker_sum.svg';
import workerLineIcon from '@/assets/icons/svg/worker_line.svg';
import workerUnlineIcon from '@/assets/icons/svg/worker_unline.svg';
import workerPsIcon from '@/assets/icons/svg/worker_ps.svg';
import pathIcon from '@/assets/icons/svg/path.svg';
import closeIcon from '@/assets/icons/svg/close.svg';

// 数据定义
const loading = ref(false);
const workerList = ref<workerAreaVO[]>([]);
const total = ref(0);
const selectedWorker = ref<workerAreaVO | null>(null);
const AMapRef = ref(null);

// 轨迹相关
const isTrackMode = ref(false);
const trackData = ref<any[]>([]);
const currentWorkerId = ref<string>('');

// 查询参数
const queryParams = ref<workerAreaQuery & { searchText?: string }>({
  pageNum: 1,
  pageSize: 30,
  searchText: ''
});

// 统计数据
const totalCount = ref('');
const onlineCount = ref('');
const offlineCount = ref('');

// 送气工统计数据
const courierStats = ref<Partial<CourierSummeryVo>>({});

const statsConfig = [
  { label: '订单持单量', key: 'orderCount' },
  { label: '订单完成数', key: 'orderComplete' },
  { label: '工单持单量', key: 'workOrderCount' },
  { label: '工单完成数', key: 'workOrderComplete' },
  { label: '满瓶数', key: 'fullGasCount' },
  { label: '空瓶数', key: 'emptyGasCount' },
  { label: '今日收款', key: 'totalReceipt', prefix: '¥' },
  { label: '今日支出', key: 'totalExpense', prefix: '¥' }
];

/** 获取送气工统计数据 */
const fetchCourierStats = async (courierId: string | number) => {
  console.log('courierId==', courierId);
  try {
    const res = await getCourierMapSummary(courierId);
    console.log('返回值==', res);
    if (res.data) {
      courierStats.value = res.data;
    }
  } catch (error) {
    console.error('获取送气工统计失败:', error);
  }
};

const mockNearbyPoint = (baseLat: number, baseLon: number, offsetMeter = 200) => {
  const meterToLat = 0.000009;
  const meterToLon = 0.000011;

  const latOffset = (Math.random() - 0.5) * offsetMeter * meterToLat;
  const lonOffset = (Math.random() - 0.5) * offsetMeter * meterToLon;

  return {
    lat: +(baseLat + latOffset).toFixed(6),
    lon: +(baseLon + lonOffset).toFixed(6)
  };
};
// 获取工人列表
const getList = async () => {
  loading.value = true;
  await getDeviceStatistics();
  try {
    const params: workerAreaQuery = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize
    };

    // 如果有搜索文本，添加到name参数
    if (queryParams.value.searchText) {
      params.name = queryParams.value.searchText;
    }
    const res = await listWorkerPosition(params);
    workerList.value = (res.rows || []).map((item: any) => {
      const { lat, lon } = item?.latestPosition ?? {};
      return {
        ...item,
        lat: lat ?? '',
        lon: lon ?? ''
      };
    });
    console.log('送气工返回列表---', workerList.value);
    total.value = res.total || 0;
    // 更新地图标记点
    if (AMapRef.value) {
      AMapRef.value.addMarkers(workerList.value, {
        idKey: 'id',
        labelKey: 'name',
        latKey: 'lat',
        lngKey: 'lon'
      });
    }
  } catch (error) {
    console.error('获取工人列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 统计设备在线/离线数量
const getDeviceStatistics = async () => {
  const deviceRes = await workerMonitorDevices();
  const devices = deviceRes.rows || [];

  totalCount.value = devices.length;
  onlineCount.value = devices.filter((d: any) => d.onlineState === 'ONLINE').length;
  offlineCount.value = totalCount.value - onlineCount.value;
};

// 搜索处理
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

// 定位点击处理
const handleLocationClick = async (row: workerAreaVO) => {
  console.log('点击定位---', row);
  // 获取送气工统计数据
  await fetchCourierStats(row.id);
  selectedWorker.value = row;
  if (!row.latestPosition) {
    return;
  }
  // 获取最新的送气工坐标位置
  try {
    const res: any = await getWorkerPosition(String(row.id));
    if (res.code === 200 && res.data) {
      const { lat, lon } = res.data;
      if (lat && lon) {
        // 更新本地数据
        const index = workerList.value.findIndex((item) => item.id === row.id);
        if (index > -1) {
          workerList.value[index].lat = lat;
          workerList.value[index].lon = lon;
          // 同时更新当前 row，确保后面显示的数据是最新的
          row.lat = lat;
          row.lon = lon;
        }
        // 更新地图上的标记点位置
        if (AMapRef.value) {
          AMapRef.value.updateMarkerPosition(row.id, [Number(lon), Number(lat)], row);
        }
      }
    }
  } catch (error) {
    console.error('获取送气工最新位置失败:', error);
  }

  currentWorkerId.value = String(row.id);

  // 高亮显示指定工人的标记点
  if (AMapRef.value) {
    AMapRef.value.highlightMarker(row.id);
  }
};

//展示面板
const handleShowPanel = async (params: any) => {
  console.log('查看回调-参数', params);
  const workerDetail = await getWorkerArea(params.id || '');
  console.log('工人详情', workerDetail);
  const data = workerDetail.data || {};
  const { lat, lon } = data.latestPosition ?? {};
  selectedWorker.value = {
    ...data,
    lat: lat ?? '',
    lon: lon ?? ''
  };
  currentWorkerId.value = String(workerDetail.data.id);
  // 获取送气工统计数据
  await fetchCourierStats(workerDetail.data.id);
};

// 关闭工人详情卡片
const closeWorkerDetail = () => {
  selectedWorker.value = null;
};

// 打开轨迹回放
const handleOpenTrack = () => {
  if (!selectedWorker.value) return;
  // 记录当前ID
  currentWorkerId.value = String(selectedWorker.value.id);

  // 隐藏详情卡片
  selectedWorker.value = null;
  // 开启轨迹模式
  isTrackMode.value = true;
  // 清空旧轨迹
  trackData.value = [];
};

// 关闭轨迹回放
const handleCloseTrack = () => {
  isTrackMode.value = false;
  trackData.value = [];
  // 重新加载所有工人的点
  if (AMapRef.value) {
    AMapRef.value.addMarkers(workerList.value, {
      idKey: 'id',
      labelKey: 'name',
      latKey: 'lat',
      lngKey: 'lon'
    });
  }
};

// 搜索轨迹
const handleSearchTrack = async ({ startTime, endTime }: { startTime: string; endTime: string }) => {
  if (!currentWorkerId.value) return;

  try {
    const res = await listWorkerTrack({
      id: currentWorkerId.value,
      // id: '2002975811379437570', //固定值测试
      startTime,
      endTime
    });

    console.log('当前工人的---轨道数据', res);
    const list = res.data || [];
    trackData.value = list;
  } catch (error) {
    console.error('获取轨迹失败', error);
    ElMessage.error('获取轨迹数据失败');
  }
};

const initMap = async () => {
  await AMapRef.value?.initMap?.();
};

// 初始化
onMounted(async () => {
  await initMap();
  await getList();
});
</script>

<style scoped lang="scss">
.view-container {
  padding: 16px;
  background-color: #f5f7fa;
  height: calc(100vh - 84px);
  display: flex;
  flex-direction: column;

  .content-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding: 14px;
    border-radius: 4px;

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

  .content-main {
    display: flex;
    margin-top: 16px;
    flex: 1;
    gap: 16px;
    overflow: hidden;

    .content-left {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      height: 100%;
      max-width: 320px;
      background: #fff;
      border-radius: 4px;
      padding: 16px;

      // 统计卡片
      .stats-cards {
        display: flex;
        gap: 16px;
        flex-shrink: 0;

        .stat-card {
          flex: 1;
          padding: 14px;
          border-radius: 8px;

          .card-top {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;

            .card-icon {
              width: 20px;
              height: 20px;
              display: block;
            }

            .card-title {
              font-size: 14px;
              color: #606266;
            }
          }

          .card-count {
            font-size: 28px;
            font-weight: bold;
            text-align: center;
          }

          &.card-total {
            background: #f7fbff;

            .total-count {
              color: #0d6acb;
            }
          }

          &.card-online {
            background: #effff2;

            .online-count {
              color: #06b925;
            }
          }

          &.card-offline {
            background: #fff6f6;

            .offline-count {
              color: #f04f07;
            }
          }
        }
      }

      // 表格区域
      .table-section {
        background: #fff;
        border-radius: 4px;
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;

        .search-box {
          padding: 16px 0;
          display: flex;
          align-items: center;
        }

        .location-icon {
          width: 20px;
          height: 20px;
          cursor: pointer;
          transition: transform 0.3s;

          &:hover {
            transform: scale(1.2);
          }
        }
        .pagination-container {
          padding: unset !important;
          justify-content: center !important;
        }
      }
    }

    .content-right {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
      overflow: auto;
      position: relative;

      // 工人详情卡片
      .worker-detail-card {
        position: absolute;
        top: 0;
        left: 0;
        width: 350px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
        z-index: 10;
        padding: 16px;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;

          .worker-info {
            display: flex;
            align-items: center;
            gap: 12px;

            .worker-icon {
              img {
                width: 40px;
                height: 40px;
                display: block;
              }
            }

            .worker-text {
              .worker-name {
                font-size: 16px;
                font-weight: bold;
                color: #30343a;
                margin-bottom: 4px;
              }

              .worker-station {
                font-size: 14px;
                color: #909399;
              }
            }
          }

          .card-actions {
            display: flex;
            align-items: center;
            gap: 12px;
            .close-btn {
              width: 20px;
              height: 20px;
              cursor: pointer;
              opacity: 0.6;
              transition: opacity 0.3s;

              &:hover {
                opacity: 1;
              }
            }
          }
        }

        .card-body {
          .stat-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;

            .stat-item {
              background: #fafafa;
              padding: 16px;
              border-radius: 4px;
              text-align: center;

              .stat-label {
                font-size: 14px;
                color: #606266;
                margin-bottom: 8px;
              }

              .stat-value {
                font-size: 20px;
                font-weight: bold;
                color: #0d6acb;
              }
            }
          }
        }
      }
    }
  }
}
</style>
