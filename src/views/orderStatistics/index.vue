<template>
  <div class="order-statistics-container">
    <div class="container-main">
      <!-- 上面两个卡片 -->
      <el-row :gutter="16" class="mb-[16px]">
        <!-- 左上：实时概况 -->
        <el-col :span="12">
          <el-card shadow="never" class="stat-card">
            <SplitTitle title="实时概况" class="mb-[16px]" />
            <!-- 查询条件 -->
            <el-form :inline="true">
              <el-form-item>
                <el-tree-select
                  v-model="realtimeQuery.shopId"
                  :data="deptList"
                  clearable
                  placeholder="请选择站点"
                  :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                  check-strictly
                  :render-after-expand="false"
                  default-expand-all
                  style="width: 170px"
                  @change="handleRealtimeQuery"
                />
              </el-form-item>
              <el-form-item>
                <el-date-picker
                  v-model="realtimeQuery.dateRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 360px"
                  @change="handleRealtimeQuery"
                />
              </el-form-item>
            </el-form>

            <!-- 统计内容 -->
            <div class="stat-grid">
              <div class="stat-items-left">
                <div class="stat-item">
                  <svg-icon icon-class="order_add" class="stat-icon" />
                  <div class="stat-content">
                    <div class="stat-label">订单量（单）</div>
                    <div class="stat-value">{{ realtimeData.orderSummary.count }}</div>
                  </div>
                </div>
                <div class="stat-item">
                  <svg-icon icon-class="order_complete" class="stat-icon" />
                  <div class="stat-content">
                    <div class="stat-label">完成订单（单）</div>
                    <div class="stat-value">{{ realtimeData.orderSummary.complete }}</div>
                  </div>
                </div>
              </div>
              <div class="stat-item chart-item">
                <div ref="orderChartRef" class="chart-container"></div>
              </div>
              <div class="stat-items-left">
                <div class="stat-item">
                  <svg-icon icon-class="worker_add" class="stat-icon" />
                  <div class="stat-content">
                    <div class="stat-label">工单数（单）</div>
                    <div class="stat-value">{{ realtimeData.workOrderSummary.count }}</div>
                  </div>
                </div>
                <div class="stat-item">
                  <svg-icon icon-class="worker_complete" class="stat-icon" />
                  <div class="stat-content">
                    <div class="stat-label">完成工单（单）</div>
                    <div class="stat-value">{{ realtimeData.workOrderSummary.complete }}</div>
                  </div>
                </div>
              </div>
              <div class="stat-item chart-item">
                <div ref="workOrderChartRef" class="chart-container"></div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 右上：团队信息 -->
        <el-col :span="12">
          <el-card shadow="never" class="stat-card">
            <SplitTitle title="团队信息" class="mb-[16px]" />

            <!-- 查询条件 -->
            <el-form :inline="true">
              <el-form-item>
                <el-tree-select
                  v-model="teamQuery.shopId"
                  :data="deptList"
                  clearable
                  placeholder="请选择站点"
                  :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                  check-strictly
                  :render-after-expand="false"
                  default-expand-all
                  style="width: 170px"
                  @change="handleTeamQuery"
                />
              </el-form-item>
            </el-form>

            <!-- 统计内容 -->
            <div class="team-grid">
              <div class="team-item">
                <div class="team-left">
                  <svg-icon icon-class="woker" class="team-icon" />
                  <span class="team-label">送气工</span>
                </div>
                <div class="team-value">{{ teamData.employees }}</div>
              </div>
              <div class="team-item team-map">
                <AMap ref="amapRef" :showTool="false" height="100%" />
                <div class="map-positon">
                  <el-button type="primary" @click="goPositionDetail">点位地图</el-button>
                </div>
              </div>
              <div class="team-item">
                <div class="team-left">
                  <svg-icon icon-class="15L_empty" class="team-icon" />
                  <span class="team-label">空瓶</span>
                </div>
                <div class="team-value">{{ teamData.emptyCount }}</div>
              </div>
              <div class="team-item">
                <div class="team-left">
                  <svg-icon icon-class="50L_full" class="team-icon" />
                  <span class="team-label">满瓶</span>
                </div>
                <div class="team-value">{{ teamData.fullCount }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 下面两个卡片 -->
      <el-row :gutter="16">
        <!-- 左下：钢瓶概况 -->
        <el-col :span="12">
          <el-card shadow="never" class="stat-card">
            <SplitTitle title="钢瓶概况" class="mb-[16px]" />
            <!-- 查询条件 -->
            <el-form :inline="true">
              <el-form-item>
                <el-tree-select
                  v-model="cylinderQuery.shopId"
                  :data="deptList"
                  clearable
                  placeholder="请选择站点"
                  :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                  check-strictly
                  :render-after-expand="false"
                  default-expand-all
                  style="width: 170px"
                  @change="handleCylinderQuery"
                />
              </el-form-item>
            </el-form>

            <!-- 钢瓶规格 -->
            <div class="cylinder-spec-con">
              <div v-for="spec in cylinderData" :key="spec.specName" class="cylinder-spec mb-[16px]">
                <div class="spec-title" :style="{ backgroundColor: spec.specName.includes('15') ? '#EBFBF7' : '#FFDEDE' }">{{ spec.specName }}</div>
                <div class="spec-items">
                  <div class="spec-item">
                    <div class="spec-item-top">
                      <svg-icon :icon-class="getIconClass(spec.specName, 'sum')" class="spec-icon" />
                      <span class="spec-label">总数</span>
                    </div>
                    <div class="spec-value">{{ spec.total }}</div>
                  </div>
                  <div class="spec-item">
                    <div class="spec-item-top">
                      <svg-icon :icon-class="getIconClass(spec.specName, 'empty')" class="spec-icon" />
                      <span class="spec-label">空瓶数</span>
                    </div>
                    <div class="spec-value">{{ spec.emptyCount }}</div>
                  </div>
                  <div class="spec-item">
                    <div class="spec-item-top">
                      <svg-icon :icon-class="getIconClass(spec.specName, 'full')" class="spec-icon" />
                      <span class="spec-label">满瓶数</span>
                    </div>
                    <div class="spec-value">{{ spec.fullCount }}</div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 右下：单量排名 -->
        <el-col :span="12">
          <el-card shadow="never" class="stat-card">
            <SplitTitle title="单量排名" class="mb-[16px]" />
            <!-- 查询条件 -->
            <el-form :inline="true">
              <el-form-item>
                <el-tree-select
                  v-model="rankingQuery.shopId"
                  :data="deptList"
                  clearable
                  placeholder="请选择站点"
                  :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                  check-strictly
                  :render-after-expand="false"
                  default-expand-all
                  style="width: 170px"
                  @change="handleRankingQuery"
                />
              </el-form-item>
              <el-form-item>
                <el-date-picker
                  v-model="rankingQuery.dateRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 360px"
                  @change="handleRankingQuery"
                />
              </el-form-item>
            </el-form>
            <!-- 排名表格 -->
            <el-table :data="rankingData" border stripe max-height="400">
              <el-table-column prop="rowNo" label="排名" width="80" align="center" />
              <el-table-column prop="courierName" label="姓名" width="100" align="center" />
              <el-table-column prop="shopName" label="供应站" align="center" show-overflow-tooltip />
              <el-table-column prop="gasCount" label="配送钢瓶量" width="120" align="center" />
              <el-table-column prop="orderComplete" label="完成订单数" width="120" align="center" />
              <el-table-column prop="workOrderComplete" label="完成工单数" width="120" align="center" />
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ref, onMounted, getCurrentInstance, ComponentInternalInstance, nextTick, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { listDept } from '@/api/system/dept';
import { DeptVO } from '@/api/system/dept/types';
import { getOrderOverview, getShopTeamSummary, getGasCylinderSummary, getShopOrderRanking } from '@/api/orderStatistics/index';
import { OrderOverviewResultVo, ShopSummaryVo, GasCylinderSummaryVo, CourierRankingVo, OrderStatisticsQuery } from '@/api/orderStatistics/types';
import SplitTitle from '@/components/SplitTitle/index.vue';
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 部门列表
const deptList = ref<DeptVO[]>([]);

// 实时概况
const realtimeQuery = ref<OrderStatisticsQuery & { dateRange?: [string, string] }>({
  shopId: undefined,
  dateRange: undefined
});
const realtimeData = ref<OrderOverviewResultVo>({
  orderSummary: { count: 0, complete: 0, ratio: {} },
  workOrderSummary: { count: 0, complete: 0, ratio: {} }
});

const orderChartRef = ref<HTMLElement>();
const workOrderChartRef = ref<HTMLElement>();
let orderChart: echarts.ECharts | null = null;
let workOrderChart: echarts.ECharts | null = null;

// 团队信息
const teamQuery = ref<OrderStatisticsQuery>({
  shopId: undefined
});
const teamData = ref<ShopSummaryVo>({
  shopId: 0,
  employees: 0,
  emptyCount: 0,
  fullCount: 0
});

// 钢瓶概况
const cylinderQuery = ref<OrderStatisticsQuery>({
  shopId: undefined
});
const cylinderData = ref<GasCylinderSummaryVo[]>([]);

// 单量排名
const rankingQuery = ref<OrderStatisticsQuery & { dateRange?: [string, string] }>({
  shopId: undefined,
  dateRange: undefined
});
const rankingData = ref<CourierRankingVo[]>([]);

/** 查询部门列表 */
const getDeptList = async () => {
  const res = await listDept();
  if (res.data) {
    const treeData = proxy?.handleTree<DeptVO>(res.data, 'deptId');
    deptList.value = treeData || [];
  }
};

/** 查询实时概况 */
const handleRealtimeQuery = async () => {
  const params: OrderStatisticsQuery = {
    shopId: realtimeQuery.value.shopId
  };
  if (realtimeQuery.value.dateRange && realtimeQuery.value.dateRange.length === 2) {
    params.startTime = realtimeQuery.value.dateRange[0];
    params.endTime = realtimeQuery.value.dateRange[1];
  }
  const res = await getOrderOverview(params);
  console.log('实时概况：', res.data);
  realtimeData.value = res.data;
  nextTick(() => {
    updateCharts();
  });
};

/** 查询团队信息 */
const handleTeamQuery = async () => {
  const params: OrderStatisticsQuery = {
    shopId: teamQuery.value.shopId
  };
  const res = await getShopTeamSummary(params);
  teamData.value = res.data;
};

/** 查询钢瓶概况 */
const handleCylinderQuery = async () => {
  const params: OrderStatisticsQuery = {
    shopId: cylinderQuery.value.shopId
  };
  const res = await getGasCylinderSummary(params);
  cylinderData.value = res.data;
};

/** 查询单量排名 */
const handleRankingQuery = async () => {
  const params: OrderStatisticsQuery = {
    shopId: rankingQuery.value.shopId
  };
  if (rankingQuery.value.dateRange && rankingQuery.value.dateRange.length === 2) {
    params.startTime = rankingQuery.value.dateRange[0];
    params.endTime = rankingQuery.value.dateRange[1];
  }
  const res = await getShopOrderRanking(params);
  rankingData.value = res.data;
};

/** 初始化图表 */
const initCharts = () => {
  if (orderChartRef.value) {
    orderChart = echarts.init(orderChartRef.value);
  }
  if (workOrderChartRef.value) {
    workOrderChart = echarts.init(workOrderChartRef.value);
  }
};

/** 更新图表数据 */
const updateCharts = () => {
  const getOption = (title: string, summary: any) => {
    const { count, complete, ratio } = summary;

    // 构造数据
    let chartData = [];
    if (ratio && Object.keys(ratio).length > 0) {
      const colors = ['#8d7fec', '#5085f2', '#e75fc3', '#f87be2', '#f2719a', '#fca4bb', '#f59a8f', '#fdb301', '#57e7ec', '#cf9ef1'];
      chartData = Object.entries(ratio).map(([key, value], index) => ({
        value: value,
        legendname: key,
        name: `${key}  ${value}`,
        itemStyle: { color: colors[index % colors.length] }
      }));
    }

    return {
      title: [
        // {
        //   text: title,
        //   textStyle: { fontSize: 16, color: '#303133' },
        //   left: '2%'
        // },
        {
          text: '总计',
          subtext: `${count}`,
          textStyle: { fontSize: 12, color: '#909399' },
          subtextStyle: { fontSize: 16, color: '#303133', fontWeight: 'bold' },
          textAlign: 'center',
          x: '34.5%',
          y: '42%'
        }
      ],
      tooltip: {
        trigger: 'item',
        formatter: function (params: any) {
          return `${params.seriesName}<br/>${params.marker}${params.data.legendname}<br/>数量：${params.data.value}<br/>占比：${params.percent}%`;
        }
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        left: '60%',
        align: 'left',
        top: 'middle',
        textStyle: { color: '#8C8C8C' },
        height: '80%',
        avoidLabelOverlap: true,
        itemWidth: 14, // 图例图形宽度
        itemHeight: 14 // 图例图形高度
      },
      series: [
        {
          name: title,
          type: 'pie',
          center: ['35%', '50%'],
          radius: ['45%', '65%'],
          clockwise: false,
          avoidLabelOverlap: true,
          minAngle: 15, // 设置最小角度，防止小数值扇区太窄导致标签不显示
          label: {
            show: false,
            position: 'outside',
            formatter: (params: any) => params.data.legendname
          },
          labelLine: {
            length: 15,
            length2: 10,
            smooth: true
          },
          data: chartData
        }
      ]
    };
  };

  if (orderChart) {
    const orderSummary = {
      ...realtimeData.value.orderSummary,
      ratio: {
        '瓶装气订单': realtimeData.value.orderSummary.ratio.gas,
        '配件订单': realtimeData.value.orderSummary.ratio.accessories
      }
    };
    orderChart.setOption(getOption('订单统计', orderSummary));
  }
  if (workOrderChart) {
    workOrderChart.setOption(getOption('工单统计', realtimeData.value.workOrderSummary));
  }
};

/** 获取图标类名 */
const getIconClass = (title: string, type: 'sum' | 'empty' | 'full') => {
  // 将 "kg" 转换为 "L" 以匹配图标文件名
  const formattedTitle = title.replace('kg', 'L');
  return `${formattedTitle}_${type}`;
};

const goPositionDetail = () => router.push({ path: '/positionDetail' });

const handleResize = () => {
  orderChart?.resize();
  workOrderChart?.resize();
};

/** 初始化 */
onMounted(() => {
  getDeptList();
  handleRealtimeQuery();
  handleTeamQuery();
  handleCylinderQuery();
  handleRankingQuery();
  initCharts();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  orderChart?.dispose();
  workOrderChart?.dispose();
});
</script>

<style scoped lang="scss">
.order-statistics-container {
  padding: 16px;
  background: #f7f7f7;
  height: 100vh;
  .container-main {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: auto;
    overflow-x: hidden;
    &::-webkit-scrollbar {
      width: 0;
      height: 0;
    }
    .el-row {
      flex: 1;
    }
    .stat-card {
      height: 100%;
      :deep(.el-card__body) {
        height: 100%;
        padding: 20px;
        display: flex;
        flex-direction: column;
        // 实时概况
        .stat-grid {
          flex: 1;
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 16px;

          .stat-items-left {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }

          .stat-item {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            background: #f5f7fa;
            border-radius: 8px;
            gap: 12px;
            height: calc(50% - 8px);

            &.chart-item {
              padding: 4px;
              display: flex;
              flex-direction: column;
              align-items: stretch;
              height: auto;
            }

            .chart-container {
              width: 100%;
              height: 200px;
            }

            .stat-icon {
              font-size: 40px;
              flex-shrink: 0;
            }

            .stat-content {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 4px;

              .stat-label {
                font-size: 13px;
                color: #606266;
                white-space: nowrap;
              }

              .stat-value {
                font-size: 22px;
                font-weight: 600;
                color: #303133;
              }
            }
          }
        }
        // 团队信息
        .team-grid {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;

          .team-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 31px 20px;
            background: #f5f7fa;
            border-radius: 8px;

            .team-left {
              display: flex;
              align-items: center;
              gap: 12px;

              .team-icon {
                font-size: 32px;
              }

              .team-label {
                font-size: 14px;
                color: #606266;
              }
            }

            .team-value {
              font-size: 24px;
              font-weight: 600;
              color: #303133;
            }
          }
          .team-map {
            padding: unset;
            position: relative;
            .map-positon {
              position: absolute;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%);
            }
          }
        }
        // 钢瓶概况
        .cylinder-spec-con {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          height: calc(100% - 80px);
          .cylinder-spec {
            width: 100%;
            display: flex;
            height: 50%;
            .spec-title {
              width: 60px;
              display: flex;
              justify-content: center;
              align-items: center;
              font-size: 18px;
              font-weight: 600;
              color: #303133;
              margin-right: 12px;
              border-radius: 8px;
            }

            .spec-items {
              flex: 1;
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px;
            }

            .spec-item {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding: 16px;
              background: #f5f7fa;
              border-radius: 8px;
              gap: 12px;

              .spec-item-top {
                display: flex;
                align-items: center;
                gap: 8px;

                .spec-icon {
                  font-size: 28px;
                }

                .spec-label {
                  font-size: 14px;
                  color: #606266;
                }
              }

              .spec-value {
                font-size: 20px;
                font-weight: 600;
                color: #303133;
              }
            }
          }
        }
      }
    }
  }
}
</style>
