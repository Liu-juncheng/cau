<template>
  <div class="map-container">
    <div ref="mapRef" class="map" :style="mapStyle">
      <div class="controls" v-if="showTool">
        <el-tooltip content="绘制区域" placement="right" effect="light">
          <el-icon size="30"><Crop @click="startDrawPolygon" color="#356eab" /></el-icon>
        </el-tooltip>
        <!-- <el-tooltip content="当前定位" placement="right" effect="light">
        <el-icon size="30" @click="getCurrentPosition" color="#356eab"><LocationInformation /></el-icon>
      </el-tooltip> -->
        <el-tooltip content="清除区域" placement="right" effect="light">
          <el-icon size="30" @click="clearPolygons" color="#356eab"> <Delete /></el-icon>
        </el-tooltip>
      </div>

      <!-- 轨迹播放组件 -->
      <div v-if="showTrack" class="track-panel-overlay">
        <div class="track-main-content">
          <!-- 上部分：时间选择 -->
          <div class="track-header">
            <el-date-picker
              v-model="trackTimeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              size="small"
              style="width: 360px"
              :disabled-date="disabledDate"
            />
            <el-button type="primary" size="small" @click="handleTrackSearch">确认</el-button>
          </div>

          <!-- 下部分：播放控制 -->
          <div class="track-controls">
            <!-- 播放/暂停 -->
            <div class="play-btn" @click="togglePlay">
              <el-icon size="20">
                <VideoPause v-if="isPlaying" />
                <VideoPlay v-else />
              </el-icon>
            </div>

            <!-- 进度条与时间 -->
            <div class="progress-container">
              <el-slider
                v-model="playProgress"
                :max="100"
                :format-tooltip="formatTooltip"
                @change="handleSliderChange"
                @input="handleSliderInput"
                :disabled="!hasTrackData"
              />
              <div class="time-display">
                {{ curPlayTime || '暂无轨迹数据' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 关闭按钮 -->
        <div class="track-close" @click="handleCloseTrack">
          <el-icon size="20"><CloseBold /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch, onUnmounted, defineExpose, computed, shallowRef } from 'vue';
import { ElMessage } from 'element-plus';
import AMapLoader from '@amap/amap-jsapi-loader';
import workerPsIcon from '@/assets/icons/svg/worker_ps.svg';
import { VideoPlay, VideoPause, CloseBold, Crop, Delete, LocationInformation } from '@element-plus/icons-vue';
import moment from 'moment';

const mapRef = ref<HTMLDivElement | null>(null);
const map = ref<any>(null);
const mouseTool = ref<any>(null);
const polygons = ref<any[]>([]);
const polygonsData = ref<any[]>([]);
const currentMarker = ref<any>(null);
let AMapInstance: any = null;
let isMapInitialized = false;

// 轨迹相关状态
const trackTimeRange = ref<any>([]);
// 最近七天（含今天）
const disabledDate = (time: Date) => {
  const now = moment(); // 当前时间
  const sevenDaysAgo = moment().subtract(7, 'days');
  return moment(time).isAfter(now, 'day') || moment(time).isBefore(sevenDaysAgo, 'day');
};

const isPlaying = ref(false);
const playProgress = ref(0);
const curPlayTime = ref('');
const trackMarker = shallowRef<any>(null);
const trackPolyline = shallowRef<any>(null);
const trackPassedPolyline = shallowRef<any>(null);
let playTimer: any = null;
let trackPoints: any[] = []; // 解析后的经纬度数组
let trackRawData = ref([]); // 原始数据引用

const props = defineProps({
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '800px'
  },
  showTool: {
    type: Boolean,
    default: true
  },
  // 是否显示轨迹播放
  showTrack: {
    type: Boolean,
    default: false
  },
  // 轨迹数据
  trackData: {
    type: Array,
    default: () => []
  }
});

// const emit = defineEmits(['showPanel']);
const emit = defineEmits<{
  (e: 'showPanel', item: any): void;
  (e: 'markerClick', item: any): void;
  (e: 'closeTrack'): void;
  (e: 'searchTrack', range: { startTime: string; endTime: string }): void;
}>();

const mapStyle = computed(() => ({
  width: props.width,
  height: props.height
}));

interface MarkerOptions {
  icon?: string; // 图标地址
  showClose?: boolean; // 是否显示关闭按钮
  closeText?: string; // 关闭按钮文字
  className?: string; // 外层 class
  onClose?: () => void; // 关闭回调
}

/** 初始化地图函数 */
const initMap = async () => {
  if (isMapInitialized || !mapRef.value) return;

  try {
    if (!AMapInstance) {
      AMapInstance = await AMapLoader.load({
        key: '58a54e65843591cac1380d878ef065d5', //高德key密钥
        version: '2.0',
        plugins: ['AMap.MouseTool', 'AMap.Geolocation']
      });
    }

    if (!map.value && mapRef.value) {
      map.value = new AMapInstance.Map(mapRef.value as HTMLDivElement, {
        zoom: 14,
        center: [120.755486, 30.746129],
        viewMode: '3D'
      });

      mouseTool.value = new AMapInstance.MouseTool(map.value);
      mouseTool.value.on('draw', (event: any) => {
        polygons.value.push(event.obj);
        const path = event.obj.getPath().map((p: any) => [p.lng, p.lat]);
        polygonsData.value.push(path);
      });

      isMapInitialized = true;
    }
  } catch (error) {
    console.error('地图初始化失败:', error);
    ElMessage.error('地图加载失败，请刷新页面重试');
  }
};

// 轨迹播放逻辑
const hasTrackData = computed(() => trackRawData.value && trackRawData.value.length > 0);

// 监听轨迹显示状态
watch(
  () => props.showTrack,
  (val) => {
    if (!val) {
      stopPlay();
      clearTrack();
    } else {
      // 初始化时间范围，默认为今天
      if (!trackTimeRange.value || trackTimeRange.value.length === 0) {
        const start = moment().startOf('day').format('YYYY-MM-DD HH:mm:ss');
        const end = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
        trackTimeRange.value = [start, end];
      }
    }
  }
);

// 监听轨迹数据变化
watch(
  () => props.trackData,
  (val: any[]) => {
    console.log('监听原始轨道数据', props.trackData);
    // 标准化数据
    let processedData = (val || []).map((item: any) => ({
      ...item,
      lon: Number(item.lon || item.lng || item.longitude),
      lat: Number(item.lat || item.latitude),
      updateTime: item.updateTime || item.createTime || item.locatetime || item.time || ''
    }));

    // 按照时间排序,避免乱序,引发轨迹紊乱
    processedData.sort((a: any, b: any) => {
      const t1 = new Date(a.updateTime).getTime();
      const t2 = new Date(b.updateTime).getTime();
      return t1 - t2;
    });

    // 去重（去除相邻的重复坐标点）
    processedData = processedData.filter((item: any, index: number, arr: any[]) => {
      if (index === 0) return true;
      const prev = arr[index - 1];
      // 如果经纬度与上一个点完全一致，则过滤
      return item.lon !== prev.lon || item.lat !== prev.lat;
    });
    trackRawData.value = processedData;
    console.log('监听轨道数据标准化及去重后', trackRawData.value);
    initTrack();
  },
  { deep: true }
);

// 格式化 tooltip
const formatTooltip = (val: number) => {
  if (!hasTrackData.value) return '0%';
  return val.toFixed(0) + '%';
};

// 确认搜索
const handleTrackSearch = () => {
  if (!trackTimeRange.value || trackTimeRange.value.length < 2) {
    ElMessage.warning('请选择开始时间和结束时间');
    return;
  }
  emit('searchTrack', {
    startTime: trackTimeRange.value[0],
    endTime: trackTimeRange.value[1]
  });
};

// 关闭面板
const handleCloseTrack = () => {
  stopPlay();
  clearTrack();
  emit('closeTrack');
};

// 初始化轨迹
const initTrack = () => {
  // 清除旧的，但保留数据
  clearTrack(true);
  if (!trackRawData.value || trackRawData.value.length === 0) {
    curPlayTime.value = '';
    playProgress.value = 0;
    return;
  }

  if (!map.value || !AMapInstance) return;

  //  转换路径数据
  trackPoints = trackRawData.value.map((item) => [item.lon, item.lat]);
  console.log('将路径转为二维数组', trackRawData);

  //  绘制完整路径 (灰色背景线)
  trackPolyline.value = new AMapInstance.Polyline({
    path: trackPoints,
    showDir: true,
    strokeColor: '#28F', // 线颜色
    strokeOpacity: 0.4, // 线透明度
    strokeWeight: 6 // 线宽
  });
  map.value.add(trackPolyline.value);

  // 绘制已通过路径 (高亮线) - 初始为空
  trackPassedPolyline.value = new AMapInstance.Polyline({
    path: [],
    strokeColor: '#AF5', // 经过路线颜色
    strokeOpacity: 1,
    strokeWeight: 6
  });
  map.value.add(trackPassedPolyline.value);

  // 起点 Marker (小车或人)
  const startPos = trackPoints[0];
  const markerContent = document.createElement('div');
  markerContent.innerHTML = `<img src="${workerPsIcon}" style="width: 40px; height: 40px;">`;

  trackMarker.value = new AMapInstance.Marker({
    position: startPos,
    content: markerContent,
    offset: new AMapInstance.Pixel(-20, -20),
    zIndex: 300
  });
  map.value.add(trackMarker.value);

  // 调整视野
  map.value.setFitView([trackPolyline.value]);

  // 初始化状态
  playProgress.value = 0;
  curPlayTime.value = trackRawData.value[0]?.updateTime || '';
  isPlaying.value = false;
};

// 清除轨迹
const clearTrack = (keepData = false) => {
  if (map.value) {
    if (trackPolyline.value) map.value.remove(trackPolyline.value);
    if (trackPassedPolyline.value) map.value.remove(trackPassedPolyline.value);
    if (trackMarker.value) map.value.remove(trackMarker.value);
  }
  trackPolyline.value = null;
  trackPassedPolyline.value = null;
  trackMarker.value = null;
  trackPoints = [];
  if (!keepData) {
    trackRawData.value = [];
  }
};

// 播放/暂停
const togglePlay = () => {
  console.log('开始播放-----', hasTrackData.value);
  console.log('开始播放-----数据', trackRawData.value);

  if (!hasTrackData.value) {
    ElMessage.warning('暂无轨迹数据');
    return;
  }

  if (isPlaying.value) {
    pausePlay();
  } else {
    startPlay();
  }
};

//开始播放
const startPlay = () => {
  if (playProgress.value >= 100) {
    playProgress.value = 0;
  }
  isPlaying.value = true;
  loopPlay();
};

//暂停播放
const pausePlay = () => {
  isPlaying.value = false;
  if (playTimer) {
    clearTimeout(playTimer);
    playTimer = null;
  }
};

//停止播放
const stopPlay = () => {
  isPlaying.value = false;
  if (playTimer) {
    clearTimeout(playTimer);
    playTimer = null;
  }
  playProgress.value = 0;
  updateTrackStateByProgress(0);
};

// 循环播放逻辑
const loopPlay = () => {
  if (!isPlaying.value) return;

  // 每次步进 0.5% (可调整速度)
  let nextProgress = playProgress.value + 0.2; // 0.2 添加进度, 0.5稍微较快
  if (nextProgress >= 100) {
    nextProgress = 100;
    isPlaying.value = false;
    updateTrackStateByProgress(100);
    return;
  }

  playProgress.value = nextProgress;
  updateTrackStateByProgress(nextProgress);

  playTimer = setTimeout(loopPlay, 40); // 40ms ~ 25fps
};

// 是否需要拖拽播放
const handleSliderChange = (val: number) => {
  updateTrackStateByProgress(val);
};

const handleSliderInput = (val: number) => {
  // 拖动时暂停播放会体验更好，或者实时更新
  // updateTrackStateByProgress(val);
};

// 根据进度更新状态 (核心同步逻辑)
const updateTrackStateByProgress = (progress: number) => {
  if (!trackRawData.value || trackRawData.value.length === 0) return;

  // 计算当前所在的索引
  // 总点数 N, 索引范围 [0, N-1]
  const totalPoints = trackRawData.value.length;
  const currentIndexFloat = (progress / 100) * (totalPoints - 1);
  const index = Math.floor(currentIndexFloat);

  //  获取当前数据
  const currentItem = trackRawData.value[index];
  if (currentItem) {
    curPlayTime.value = currentItem.updateTime;
  }

  //  更新 Marker 位置
  // 优化：计算插值点
  // index 是整数部分，remainder 是小数部分
  // P = P_start + (P_end - P_start) * remainder
  const nextIndex = Math.min(index + 1, totalPoints - 1);
  const p1 = trackPoints[index];
  const p2 = trackPoints[nextIndex];

  if (p1 && p2 && trackMarker.value) {
    // 简单线性插值
    const remainder = currentIndexFloat - index;
    const lng = p1[0] + (p2[0] - p1[0]) * remainder;
    const lat = p1[1] + (p2[1] - p1[1]) * remainder;

    trackMarker.value.setPosition([lng, lat]);
    // 如果要旋转车头方向，可以计算角度
    // trackMarker.value.setAngle(...)
  }

  // 更新已走过的路径
  // 截取 0 到 index+1 的点，加上当前插值点
  if (trackPassedPolyline.value && trackPoints.length > 0) {
    const passedPath = trackPoints.slice(0, index + 1);
    if (p1 && p2 && p1 !== p2) {
      const remainder = currentIndexFloat - index;
      const lng = p1[0] + (p2[0] - p1[0]) * remainder;
      const lat = p1[1] + (p2[1] - p1[1]) * remainder;
      passedPath.push([lng, lat]);
    }
    trackPassedPolyline.value.setPath(passedPath);
  }
};

/** 重新渲染地图（用于对话框打开后） */
const refreshMap = () => {
  if (map.value) {
    nextTick(() => {
      map.value?.getSize();
      map.value?.setFitView();
    });
  }
};

// 监听容器尺寸变化，重新渲染地图
const resizeObserver = ref<ResizeObserver | null>(null);

/** 绘制多边形区域 */
const startDrawPolygon = () => {
  if (!mouseTool.value) return;
  mouseTool.value.polygon({
    strokeColor: '#1791fc',
    strokeWeight: 2,
    fillColor: '#1791fc',
    fillOpacity: 0.3
  });
};

/** 获取当前位置并打点 */
const getCurrentPosition = () => {
  if (!map.value || !AMapInstance) {
    ElMessage.warning('地图未初始化，请稍候再试');
    return;
  }
  // 显示加载提示
  const loadingMessage = ElMessage({
    message: '正在获取位置信息...',
    type: 'info',
    duration: 0
  });
  map.value.plugin('AMap.Geolocation', () => {
    const geolocation = new AMapInstance.Geolocation({
      enableHighAccuracy: true, // 启用高精度定位
      timeout: 30000,
      zoomToAccuracy: true,
      convert: true,
      showButton: false,
      showMarker: false,
      showCircle: false
    });

    geolocation.getCurrentPosition((status: string, result: any) => {
      if (status === 'complete' && result.position) {
        console.log('定位结果:', result); // 打印定位结果

        const { lng, lat } = result.position;
        map.value.setZoomAndCenter(14, [lng, lat]);
        if (currentMarker.value) {
          currentMarker.value.setPosition([lng, lat]);
        } else {
          currentMarker.value = new AMapInstance.Marker({
            position: [lng, lat],
            anchor: 'bottom-center',
            title: '当前位置'
          });

          map.value.setCenter([lng, lat]);
          currentMarker.value.setMap(map.value);
        }

        map.value.setFitView([currentMarker.value], false, [50, 50, 50, 50]);
        loadingMessage.close();
        ElMessage.success(`定位成功：经度 ${lng.toFixed(6)}, 纬度 ${lat.toFixed(6)}`);
      } else {
        console.error('定位失败：', result);
        loadingMessage.close();
        let errorMsg = '定位失败';
        if (result && result.message) {
          errorMsg = result.message;
        } else if (status === 'error') {
          errorMsg = '定位服务不可用，请检查浏览器定位权限';
        } else if (status === 'no_data') {
          errorMsg = '无法获取位置信息，请检查网络连接';
        }
        ElMessage.error(errorMsg);
      }
    });
  });
};

/** 清除所有区域 */
const clearPolygons = () => {
  if (!map.value) return;
  polygons.value.forEach((p) => map.value.remove(p));
  polygons.value = [];
  polygonsData.value = [];
  if (mouseTool.value) mouseTool.value.close(true);
};

/** 获取绘制的多边形坐标数据 */
const getPolygonsData = () => {
  return polygonsData.value;
};

/** 设置多边形坐标数据（用于回显） */
const setPolygonsData = (data: any[]) => {
  if (!map.value || !AMapInstance || !data || data.length === 0) return;

  // 清除现有多边形
  clearPolygons();

  // 绘制多边形
  data.forEach((path) => {
    const polygon = new AMapInstance.Polygon({
      path: path,
      strokeColor: '#1791fc',
      strokeWeight: 2,
      fillColor: '#1791fc',
      fillOpacity: 0.3
    });
    polygon.setMap(map.value);
    polygons.value.push(polygon);
    polygonsData.value.push(path);
  });

  // 自适应显示所有多边形
  if (polygons.value.length > 0) {
    map.value.setFitView(polygons.value);
  }
};
const markersMap = ref<Map<string | number, any>>(new Map());
const currentActiveId = ref<string | number | null>(null);

import workerActiveIcon from '@/assets/icons/svg/worker_active.svg';

// 创建标记点内容 DOM
const createMarkerContent = (label: string, icon: string, isActive: boolean) => {
  const markerContent = document.createElement('div');
  markerContent.className = `custom-marker-wrapper ${isActive ? 'active' : ''}`;

  // 只有激活状态才显示 Label
  if (isActive && label) {
    const labelDiv = document.createElement('div');
    labelDiv.className = 'marker-label';
    labelDiv.innerText = label;
    markerContent.appendChild(labelDiv);
  }

  const iconWrapper = document.createElement('div');
  iconWrapper.className = 'marker-icon-wrapper';

  const img = document.createElement('img');
  img.src = icon;
  img.className = 'marker-icon';
  iconWrapper.appendChild(img);

  markerContent.appendChild(iconWrapper);
  return markerContent;
};

/** 批量添加标记点 */
const addMarkers = (dataList: any[], options: { idKey?: string; labelKey?: string; latKey?: string; lngKey?: string } = {}) => {
  if (!map.value || !AMapInstance) return;
  // 清除旧点
  clearMarkers();
  const { idKey = 'id', labelKey = 'name', latKey = 'lat', lngKey = 'lon' } = options;
  dataList.forEach((item) => {
    const id = item[idKey];
    const lat = item[latKey];
    const lng = item[lngKey];
    const label = item[labelKey];

    if (!lat || !lng) return;
    const content = createMarkerContent(label, workerPsIcon, false);
    const marker = new AMapInstance.Marker({
      position: [lng, lat],
      content: content,
      offset: new AMapInstance.Pixel(-20, -50),
      extData: { id, item } // 存储数据供点击使用
    });

    marker.on('click', () => {
      highlightMarker(id);
      // 触发父组件事件（如有需要，可以通过 defineEmits 定义）
      console.log('地图点击落点-id', item);
      emit('showPanel', item);
    });

    marker.setMap(map.value);
    markersMap.value.set(id, marker);
  });

  // 适应所有点
  if (markersMap.value.size > 0) {
    map.value.setFitView(Array.from(markersMap.value.values()));
  }
};

/** 高亮指定标记点 */
const highlightMarker = (id: string | number) => {
  if (!map.value || !id) return;

  // 1. 重置上一个高亮
  if (currentActiveId.value !== null && currentActiveId.value !== id) {
    const prevMarker = markersMap.value.get(currentActiveId.value);
    if (prevMarker) {
      const prevItem = prevMarker.getExtData().item;
      // 恢复普通状态：无label，普通icon
      prevMarker.setContent(createMarkerContent(prevItem.name, workerPsIcon, false));
      prevMarker.setzIndex(100);
    }
  }

  // 2. 设置新高亮
  const currMarker = markersMap.value.get(id);
  if (currMarker) {
    const currItem = currMarker.getExtData().item;
    // 激活状态：有label，高亮icon
    currMarker.setContent(createMarkerContent(currItem.name, workerActiveIcon, true));
    currMarker.setzIndex(200); // 提高层级
    currentActiveId.value = id;
    // 中心漫游
    map.value.setZoomAndCenter(16, currMarker.getPosition());
  }
};

/** 清除所有标记点 */
const clearMarkers = () => {
  if (!map.value) return;
  markersMap.value.forEach((marker) => {
    marker.setMap(null);
  });
  markersMap.value.clear();
  currentActiveId.value = null;
};

/**回调显示面板 */
const showPanel = (item: any) => {
  return item || {};
};

onMounted(async () => {
  // 延迟初始化，确保容器已渲染
  await nextTick();
  setTimeout(() => {
    initMap();
  }, 100);

  // 监听容器尺寸变化
  if (mapRef.value) {
    resizeObserver.value = new ResizeObserver(() => {
      if (map.value) {
        setTimeout(() => {
          map.value?.getSize();
          map.value?.setFitView();
        }, 100);
      }
    });
    resizeObserver.value.observe(mapRef.value);
  }
});

onUnmounted(() => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect();
  }
  if (map.value) {
    map.value.destroy();
    map.value = null;
  }
});

/** 更新指定标记点位置 */
const updateMarkerPosition = (id: string | number, position: [number, number], item?: any) => {
  if (!map.value || !id) return;
  const marker = markersMap.value.get(id);
  if (marker) {
    marker.setPosition(position);
    if (item) {
      // 更新 extData 里的数据
      const oldExtData = marker.getExtData();
      marker.setExtData({
        ...oldExtData,
        item: {
          ...oldExtData.item,
          ...item,
          lon: position[0],
          lat: position[1]
        }
      });
      // 如果当前正处于激活高亮状态，需要重新设置 content 可能是因为 item 里的 name 可能变了
      // 但更重要的是让 highlightMarker 能够获取到最新的位置进行中心居中
      if (currentActiveId.value === id) {
        marker.setContent(createMarkerContent(item.name || oldExtData.item.name, workerActiveIcon, true));
      }
    }
  }
};

// 暴露方法供父组件调用
defineExpose({
  refreshMap,
  initMap,
  getPolygonsData,
  setPolygonsData,
  clearPolygons,
  addMarkers,
  highlightMarker,
  clearMarkers,
  updateMarkerPosition
});
</script>

<style scoped lang="scss">
.map-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.controls {
  position: absolute;
  top: 60px;
  right: 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1000;
  background: #fff;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);

  button {
    margin: 5px;
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    background-color: #409eff;
    color: white;
    cursor: pointer;
    &:hover {
      background-color: #66b1ff;
    }
  }
}

.info {
  position: absolute;
  bottom: 10px;
  left: 10px;
  background: rgba(255, 255, 255, 0.9);
  padding: 10px;
  border-radius: 8px;
  width: 380px;
  max-height: 200px;
  overflow: auto;
  font-size: 12px;
}
</style>

<style lang="scss">
// 自定义标记点样式 (不使用 scoped,因为这些是动态创建的 DOM)
.custom-marker-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;

  .marker-label {
    background: #409eff;
    color: #fff;
    padding: 4px 12px;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    margin-bottom: 8px;
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
    position: relative;

    // 小三角形指向图标
    &::after {
      content: '';
      position: absolute;
      bottom: -6px;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 6px solid #409eff;
    }
  }

  .marker-icon-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;

    .marker-icon {
      width: 40px;
      height: 40px;
      display: block;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
      transition: transform 0.3s ease;
    }

    .marker-close-btn {
      position: absolute;
      top: -8px;
      right: -8px;
      width: 20px;
      height: 20px;
      background: #f56c6c;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      transition: all 0.3s ease;

      &:hover {
        background: #f78989;
        transform: scale(1.1);
      }
    }
  }

  &:hover {
    .marker-icon {
      transform: scale(1.1);
    }
  }
}

// 轨迹播放组件样式
.track-panel-overlay {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 2000;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 16px;
  width: 600px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  .track-main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-right: 16px;

    .track-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .track-controls {
      display: flex;
      align-items: center;
      gap: 16px;

      .play-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #ecf5ff;
        color: #409eff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background: #409eff;
          color: #fff;
        }
      }

      .progress-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;

        // 调整slider的padding，使其紧凑
        .el-slider {
          height: 20px; // 减少高度占用
        }

        .time-display {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
  }

  .track-close {
    cursor: pointer;
    color: #909399;
    padding: 4px;
    transition: color 0.3s;

    &:hover {
      color: #f56c6c;
    }
  }
}
</style>
