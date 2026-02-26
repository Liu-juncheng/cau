<template>
  <div class="app-container">
    <TopHeader title="视频回放">
      <template #action>
        <el-button @click="router.go(-1)">返回</el-button>
      </template>
    </TopHeader>
    <div class="my-content">
      <div class="my-content-left">
        <div class="tit">历史回放</div>
        <div class="my-form">
          <div class="my-form-item">
            <div class="label">开始时间</div>
            <el-date-picker
              v-model="stateData.queryParams.startDate"
              type="date"
              placeholder="请选择"
              format="YYYY/MM/DD"
              value-format="YYYY-MM-DD"
            />
          </div>
          <div class="my-form-item">
            <div class="label">结束时间</div>
            <el-date-picker v-model="stateData.queryParams.endDate" type="date" placeholder="请选择" format="YYYY/MM/DD" value-format="YYYY-MM-DD" />
          </div>
          <div class="my-form-btn">
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </div>
        </div>

        <div class="replay-list-con">
          <div
            v-for="item in stateData.tableData"
            :key="item.id"
            @click="handleSelect(item)"
            :class="['replay-item', activeReplay.id === item.id ? 'active' : '']"
          >
            <div class="name">{{ item.fileName }}</div>
            <div class="time">{{ item.startTime }} - {{ item.endTime }}</div>
          </div>
        </div>
      </div>
      <div class="my-content-right">
        <div class="content">
          <div class="tit">{{ deviceName || '未知设备' }}</div>
          <div class="middle">
            <!-- 视频播放区域 -->
            <div id="replayPlayer" class="player-box"></div>
            <div v-if="!activeReplay.url" class="no-video">请选择回放记录播放</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import TopHeader from '@/components//TopHeader';
// import { securityCameraGetReplayList } from '@/api/securityControl/videoSupervision';
import Player from 'xgplayer';
import HlsJsPlayer from 'xgplayer-hls';
import 'xgplayer/dist/index.min.css';
import { useRoute, useRouter } from 'vue-router';
import { reactive, toRefs, onMounted, nextTick } from 'vue';

const router = useRouter();
const route = useRoute();

const deviceName = ref('监控设备');
const playerInstance = ref(null);
const activeReplay = ref({});

const initialQuery = {
  pageNum: 1,
  pageSize: 999,
  startDate: '',
  endDate: '',
  deviceId: undefined
};

const stateData = reactive({
  queryParams: { ...initialQuery },
  tableData: [],
  total: 0,
  loading: false
});
const { queryParams } = toRefs(stateData);

onMounted(() => {
  if (route.query.id) {
    stateData.queryParams.deviceId = route.query.id;
    // 模拟获取设备名称
    deviceName.value = `监控设备-${route.query.id}`;
  }
  // getList();
});

const getList = async () => {
  stateData.loading = true;
  try {
    const res = await securityCameraGetReplayList(stateData.queryParams);
    stateData.tableData = res.data.records || [];
    stateData.total = res.data.total;
  } catch (error) {
    console.error(error);
  }
  stateData.loading = false;
};

const handleQuery = () => {
  getList();
};

const resetQuery = () => {
  stateData.queryParams.startDate = '';
  stateData.queryParams.endDate = '';
  getList();
};

const handleSelect = (item) => {
  activeReplay.value = item;
  initPlayer(item.url);
};

const initPlayer = (url) => {
  if (playerInstance.value) {
    playerInstance.value.destroy();
    playerInstance.value = null;
  }
  nextTick(() => {
    if (url) {
      playerInstance.value = new Player({
        id: 'replayPlayer',
        url: url,
        width: '100%',
        height: '100%',
        autoplay: true,
        playbackRate: [0.5, 0.75, 1, 1.5, 2]
        // plugins: [HlsJsPlayer],//支持能播放 m3u8/HLS 流
      });
    }
  });
};
</script>
<style lang="scss" scoped>
@mixin clearfix {
  &:before,
  &:after {
    content: '';
    display: table;
  }
  &:after {
    clear: both;
  }
}

.app-container {
  padding: 16px;
  background: #f7f7f7;
  .my-content {
    height: 100vh;
    display: flex;
    padding: 15px;
    font-size: 14px;
    background: #fff;

    .my-content-left {
      width: 300px;
      border-right: 1px solid #ccc;
      padding-right: 15px;
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;

      .tit {
        font-weight: bold;
        margin-bottom: 10px;
      }

      .my-form {
        .my-form-item {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          .label {
            width: 70px;
            color: #666;
          }
        }
        .my-form-btn {
          margin-top: 10px;
          display: flex;
          justify-content: flex-end;
        }
        @include clearfix;
        padding-bottom: 15px;
        margin-bottom: 5px;
        border-bottom: 1px solid #ccc;
      }

      .replay-list-con {
        flex: 1;
        overflow-y: auto;

        .replay-item {
          padding: 10px;
          border-bottom: 1px solid #eee;
          cursor: pointer;
          &:hover {
            background-color: #f5f7fa;
          }
          &.active {
            background-color: #ecf5ff;
            border-left: 3px solid #409eff;
          }
          .name {
            font-weight: bold;
            margin-bottom: 5px;
          }
          .time {
            color: #999;
            font-size: 12px;
          }
        }
      }
    }

    .my-content-right {
      padding-left: 15px;
      flex: 1;

      .content {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;

        .tit {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 15px;
        }
        .middle {
          flex: 1;
          background-color: #000;
          position: relative;
          .player-box {
            width: 100%;
            height: 100%;
          }
          .no-video {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: #fff;
          }
        }
      }
    }
  }
}
</style>
