<template>
  <div class="view-content">
    <el-container class="h-[100vh]">
      <el-aside>
        <div class="status-con">
          <div class="item">
            <div>{{ rateData.total || 0 }}</div>
            <div>总数</div>
          </div>
          <div class="item">
            <div>{{ rateData.online || 0 }}</div>
            <div>在线</div>
          </div>
          <div class="item">
            <div>{{ rateData.offline || 0 }}</div>
            <div>离线</div>
          </div>
        </div>
        <div class="search-con">
          <el-input v-model="filterTxt" placeholder="请输入">
            <template #append>
              <el-button @click="handleFilterNode" :icon="Search" />
            </template>
          </el-input>
        </div>
        <div class="tree-con">
          <el-tree
            ref="treeRef"
            :data="systemGroupTreeData"
            :filter-node-method="filterNode"
            :highlight-current="true"
            :default-expanded-keys="expandedArr"
            :expand-on-click-node="true"
            node-key="id"
          >
            <template #default="{ node, data }">
              <div class="custom-tree-node" v-on:dblclick="handleNodeDoubleClick(node, data)">
                <div>{{ data.name }}</div>
                <div class="count">
                  {{ data.id ? data.deviceNum : '' }}
                </div>
              </div>
            </template>
          </el-tree>
        </div>
      </el-aside>
      <el-main>
        <div class="video-content" ref="videoContentRef">
          <template v-if="playType === 'flv'">
            <div class="top">
              <div class="btn" @click="changeViewNum(0)">
                <span :class="viewNum === 0 ? 'iconfont icon-yigongge cur' : 'iconfont icon-yigongge'" />
              </div>
              <div class="btn" @click="changeViewNum(1)">
                <span :class="viewNum === 1 ? 'iconfont icon-sigongge cur' : 'iconfont icon-sigongge'" />
              </div>
              <div class="btn" @click="changeViewNum(2)">
                <span :class="viewNum === 2 ? 'iconfont icon-jiugongge cur' : 'iconfont icon-jiugongge'" />
              </div>
            </div>
            <div class="relative-con">
              <div :class="viewNum === 2 ? 'main main-con9' : viewNum === 1 ? 'main main-con4' : 'main'">
                <div class="item item-bg" v-for="item in viewNumArr[viewNum]" :key="item">
                  <div>双击设备添加监控画面</div>
                </div>
              </div>
              <div :class="viewNum === 2 ? 'main main-con9' : viewNum === 1 ? 'main main-con4' : 'main'">
                <div
                  @click="handleActiveNum(index)"
                  :class="activeNum === index ? 'item item-cur' : 'item'"
                  v-for="(item, index) in viewMonitorList"
                  :key="item.id"
                >
                  <!-- 监控视频 -->
                  <div :id="`monitorVideo_${viewNum}_${item.id}`" />
                  <div class="bar">
                    <div class="left"></div>
                    <div class="center">{{ item.name }}</div>
                    <div class="right">
                      <!-- <el-button
                        type="primary"
                        link
                        @click.stop="
                          $router.push({
                            path: '/smart-security/monitor-replay',
                            query: { id: item.id }
                          })
                        "
                        fang
                        >回放</el-button
                      > -->
                      <el-button type="primary" link @click.stop="handleCloseView(index)">关闭</el-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="top">
              <div class="btn" @click="changeViewNum(0)">
                <span :class="viewNum === 0 ? 'iconfont icon-yigongge cur' : 'iconfont icon-yigongge'" />
              </div>
              <div class="btn" @click="changeViewNum(1)">
                <span :class="viewNum === 1 ? 'iconfont icon-sigongge cur' : 'iconfont icon-sigongge'" />
              </div>
              <div class="btn" @click="changeViewNum(2)">
                <span :class="viewNum === 2 ? 'iconfont icon-jiugongge cur' : 'iconfont icon-jiugongge'" />
              </div>
            </div>
            <HikVideoPlayer :cameraIndexCode="hikCameraList" :layout="hikLayout" />
          </template>
        </div>
      </el-main>
    </el-container>
  </div>
</template>
<script setup lang="ts">
import { securityCameraGetCameraOnlineRate, workerMonitorDevices, stationMonitorDevices } from '@/api/securityControl/videoSupervision';
import { Search } from '@element-plus/icons-vue';
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch, getCurrentInstance } from 'vue';
import Player from 'xgplayer';
import HlsJsPlayer from 'xgplayer-hls'; //plugins: [HlsJsPlayer],//支持能播放 m3u8/HLS 流
import FlvJsPlayer from 'xgplayer-flv';
import 'xgplayer/dist/index.min.css';
const { proxy } = getCurrentInstance();

const rateData = ref({});
const filterTxt = ref('');
const hikCameraList = ref([]);
const videoContentRef = ref(null);
let rafId = null;

const getRate = () => {
  securityCameraGetCameraOnlineRate().then((res) => {
    rateData.value = res.data;
  });
};
getRate();

const viewNumArr = [1, 4, 9];
const viewNum = ref(0);
const activeNum = ref(-1);
const monitorList = ref([[], [], []]);
const treeRef = ref(null);
const systemGroupTreeData = ref([]);
const playerList = ref([]);
const expandedArr = [];

const playType = ref('flv'); // 'flv' | 'hik'

const hikLayout = computed(() => {
  if (viewNum.value === 0) return '1x1';
  if (viewNum.value === 1) return '2x2';
  if (viewNum.value === 2) return '3x3';
  return '1x1';
});

const getTree = async () => {
  try {
    const [workerRes, stationRes] = await Promise.all([
      workerMonitorDevices(),
      stationMonitorDevices({
        pageNum: 1,
        pageSize: 999,
        groupId: 1
      })
    ]);
    const workerDevices = (workerRes.rows || []).map((item) => ({
      ...item,
      id: item.deviceId,
      name: item.deviceName,
      url: item.playUrl,
      videoType: 'flv'
    }));
    const stationDevices = (stationRes.data.records || []).map((item) => ({
      ...item,
      name: item.name,
      videoType: 'hk'
    }));

    systemGroupTreeData.value = [
      {
        id: 'all',
        name: '全部设备',
        children: [
          {
            id: 'worker',
            name: '送气工',
            deviceNum: workerDevices.length,
            children: workerDevices
          },
          {
            id: 'station',
            name: '供应站',
            deviceNum: stationDevices.length,
            children: stationDevices
          }
        ]
      }
    ];
    // 默认展开
    expandedArr.push('all', 'worker', 'station');
  } catch (error) {
    console.error('获取树结构失败', error);
  }
};

const viewMonitorList = computed(() => {
  const monitors = monitorList.value[viewNum.value];
  return monitors.length > 0 ? monitors.slice(0, viewNumArr[viewNum.value]) : [];
});

watch(
  viewMonitorList,
  (newValue) => {
    newValue.forEach((item) => {
      // 检查 url 是否存在
      nextTick(() => {
        const id = `monitorVideo_${viewNum.value}_${item.id}`;
        const fdIndex = playerList.value.findIndex((item) => item.config.id === id);
        if (fdIndex === -1 && document.getElementById(id) && item.url) {
          const playerConfig: any = {
            id,
            url: item.url,
            isLive: true,
            autoplay: true,
            muted: true, //Chrome 对自动播放实时视频的硬性要求。
            width: '100%',
            height: '100%',
            playbackRate: [],
            keyShortcut: 'off',
            plugins: [FlvJsPlayer],
            enableWorker: true,
            enableStashBuffer: false, // 实时流一定要关缓存
            stashInitialSize: 128
          };
          const player = new Player(playerConfig);
          player.on('destroy', () => {
            console.log('destroy');
          });
          playerList.value.push(player);
        }
      });
    });
  },
  { deep: true }
);

const handleFilterNode = (value, data) => {
  treeRef.value.filter(filterTxt.value);
};
const filterNode = (value, data) => {
  if (data.name.includes(filterTxt.value)) return true;
};

const handleNodeDoubleClick = async (node, data) => {
  const row = data || node;
  console.log('row-当前节点数据', row);
  // // 排除目录节点
  if (['all', 'worker', 'station'].includes(row.id) || row.children) return;
  // flv 视频
  if (row.videoType === 'flv') {
    playType.value = 'flv';
    hikCameraList.value = [];
    if (monitorList.value[viewNum.value].length >= viewNumArr[viewNum.value]) {
      // 单视图模式下，直接替换
      if (viewNum.value === 0) {
        handleCloseView(0);
        monitorList.value[viewNum.value] = [row];
        localStorage.setItem('monitorList', JSON.stringify(monitorList.value));
        return;
      }
      return proxy.$modal.msgWarning('该视图画面已满，请先关闭部分画面');
    }
    // 检查是否已存在
    if (monitorList.value[viewNum.value].some((item) => item.id === row.id)) {
      return proxy.$modal.msgWarning('该视图中本画面已存在');
    }

    monitorList.value[viewNum.value].push(row);
    localStorage.setItem('monitorList', JSON.stringify(monitorList.value));
  } else {
    // 海康视频
    playType.value = 'hik';
    monitorList.value = [[], [], []];
    const code = row.serialNumber;

    // 检查当前宫格是否已满
    const maxCount = viewNumArr[viewNum.value];
    if (hikCameraList.value.length >= maxCount) {
      // 单视图模式下，直接替换
      if (viewNum.value === 0) {
        hikCameraList.value = [code];
        return;
      }
      return proxy.$modal.msgWarning('该视图画面已满，请先切换宫格或清空画面');
    }

    // 检查是否已存在
    if (hikCameraList.value.includes(code)) {
      console.log('存在相同的视频---');
      proxy?.$modal.msgWarning('该设备已在当前画面中');
      return;
    }
    // 创建新数组以触发 watch
    hikCameraList.value = [...hikCameraList.value, code];
    console.log('数据-视频数组', hikCameraList.value);
    console.log('当前宫格布局:', hikLayout.value);
  }
};

const handleCloseView = (index) => {
  // 删除之前先销毁播放器
  const monitor = monitorList.value[viewNum.value][index];
  if (monitor) {
    const fdIndex = playerList.value.findIndex((item) => item.config.id === `monitorVideo_${viewNum.value}_${monitor.id}`);
    if (fdIndex != -1) {
      let dPlayer = playerList.value.splice(fdIndex, 1);
      if (dPlayer && dPlayer.length > 0) {
        dPlayer[0].destroy();
        dPlayer = null;
      }
    }
  }

  monitorList.value[viewNum.value].splice(index, 1);
  localStorage.setItem('monitorList', JSON.stringify(monitorList.value));
};

const handleActiveNum = (index) => {
  activeNum.value = index;
};

const changeViewNum = (num) => {
  // 如果是 flv 模式，清理旧布局的播放器实例
  if (playType.value === 'flv') {
    monitorList.value[viewNum.value].forEach((item) => {
      const fdIndex = playerList.value.findIndex((playerItem) => playerItem.config.id === `monitorVideo_${viewNum.value}_${item.id}`);
      if (fdIndex != -1) {
        let dPlayer = playerList.value.splice(fdIndex, 1);
        if (dPlayer.length > 0) {
          dPlayer[0].destroy();
          dPlayer = null;
        }
      }
    });
  } else {
    // 海康模式：切换宫格时，如果当前设备数超过新宫格容量，截取前N个
    const maxCount = viewNumArr[num];
    if (hikCameraList.value.length > maxCount) {
      hikCameraList.value = hikCameraList.value.slice(0, maxCount);
    }
  }

  viewNum.value = num;
};

function handleVideoScroll() {
  // 滚动时触发 resize 事件，让海康插件更新位置
  if (rafId) {
    cancelAnimationFrame(rafId);
  }
  rafId = requestAnimationFrame(() => {
    window.dispatchEvent(new Event('hik-player-resize'));
    rafId = null;
  });
}

onMounted(async () => {
  videoContentRef.value?.addEventListener('scroll', handleVideoScroll);
  await getTree();
  monitorList.value = localStorage.getItem('monitorList') ? JSON.parse(localStorage.getItem('monitorList')) : [[], [], []];
});

onBeforeUnmount(() => {
  videoContentRef.value?.removeEventListener('scroll', handleVideoScroll);
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
});
</script>
<style lang="scss" scoped>
@mixin clearfix() {
  &:before,
  &:after {
    content: '';
    display: table;
  }

  &:after {
    clear: both;
  }
}

.view-content {
  padding: 16px;
  background: #f7f7f7;
  height: 100%;
}

.el-aside {
  height: 100%;
  padding: 15px;
  font-size: 14px;
  background-color: #ffffff;
  width: 300px;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
}

.el-main {
  height: 100%;
  font-size: 14px;
  padding-top: 0;
  padding-bottom: 0;
  padding-right: 0;
}

.cur {
  color: rgb(24, 144, 255);
}

.status-con {
  display: flex;
  justify-content: space-between;

  .item {
    padding-top: 5px;
    width: 80px;
    height: 50px;
    color: #fff;
    text-align: center;
    line-height: 20px;
    border-radius: 3px;

    &:nth-child(1) {
      background-color: rgb(51, 51, 51);
    }

    &:nth-child(2) {
      background-color: rgb(25, 190, 107);
    }

    &:nth-child(3) {
      background-color: rgb(245, 108, 108);
    }
  }
}

.search-con {
  margin-top: 15px;
}

.tree-con {
  height: 100%;
  margin-top: 15px;
  overflow-y: auto;
}

.control-con {
  margin-top: 15px;

  .content {
    margin-top: 15px;
    display: flex;
    justify-content: space-between;

    .left {
      display: flex;
      flex-wrap: wrap;
      width: 140px;
      justify-content: space-between;

      .btn {
        width: 40px;
        height: 40px;
        border: 1px solid #ccc;
        text-align: center;
        line-height: 40px;
        margin-bottom: 10px;
        cursor: pointer;
      }
    }

    .right {
      .btn-group {
        margin-top: 10px;
        display: flex;

        &:nth-child(1) {
          margin-top: 0;
        }

        .btn {
          width: 40px;
          height: 40px;
          border: 1px solid #ccc;
          text-align: center;
          line-height: 40px;

          &:nth-child(1) {
            border-right: none;
            cursor: pointer;
          }

          &:nth-child(3) {
            border-left: none;
            cursor: pointer;
          }
        }
      }
    }
  }
}

.video-content {
  height: 100%;
  background-color: #ffffff;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  box-sizing: border-box;
  padding: 15px;

  .top {
    width: 100%;
    display: flex;
    justify-content: end;
    margin-bottom: 12px;

    .btn {
      padding: 0 5px;
      cursor: pointer;
    }
  }

  .relative-con {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    max-width: 100%;
    width: 100%;
    height: 100%;
    min-height: 615px;

    .main {
      display: flex;
      flex-wrap: wrap;
      align-content: flex-start; //不加该属性，会导致九宫格视图下第二行上下位置不正确
      width: calc(100% - 15px);
      height: calc(100% - 15px);
      position: absolute;
      top: 0;
      right: 0;

      .item {
        width: 100%;
        height: 100%;
        position: relative;
        border: 1px solid #333;
        cursor: pointer;

        img,
        video {
          width: 100%;
          height: 100%;
          vertical-align: bottom;
          background-color: #000;
        }

        .bar {
          position: absolute;
          width: 100%;
          height: 30px;
          top: 0;
          left: 0;
          z-index: 6;
          background-color: rgba(0, 0, 0, 0.4);
          line-height: 30px;
          display: flex;
          justify-content: space-between;

          .left {
            padding-left: 15px;
            width: 100px;
          }

          .center {
            color: #fff;
            text-align: center;
          }

          .right {
            padding-right: 15px;
            width: 100px;
          }
        }
      }

      .item-cur {
        border: 1px solid rgb(24, 144, 255);
      }

      .item-bg {
        background-color: rgb(215, 215, 215);
        text-align: center;
        font-size: 22px;
        height: 100%;
        color: #aaa;
        cursor: not-allowed;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }

    .main-con4 {
      .item {
        width: 50%;
        height: 50%;
      }
    }

    .main-con9 {
      .item {
        width: 33.33%;
        height: 33.33%;
      }
    }
  }
}

:deep(.el-tree-node__content) {
  padding: 24px;
}

:deep(.el-tree-node__label) {
  font-size: 14px;
  font-family: SourceHanSansCN-Regular, SourceHanSansCN;
}

:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
  background-color: #ecf3ff;
  color: #428aff;
}

:deep(.el-tree-node__label) {
  width: 100%;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  user-select: none;

  .count {
    color: #aaaaaa;
  }
}
</style>
