<!-- HIK 视频播放组件,注意需要在html入口文件中引入:/static/jsencrypt.min.js和/static/web-control_1.2.7.min.js-->
<template>
  <div ref="playWndRef" id="playWnd" class="hik-play-window">
    <div v-show="loadStatus !== 'success'" class="hik-load-tip">
      <template v-if="loadStatus === 'loading'">
        <div class="hik-tip-text">插件未启动，正在尝试启动，请稍候...</div>
      </template>
      <template v-else-if="loadStatus === 'error'">
        <div class="hik-error">
          <div class="hik-error-title">未检测到海康视频插件</div>
          <div class="hik-error-desc">
            请先安装插件，安装完成后刷新页面，
            <span class="hik-error-link" @click="openInstallDoc"> 点击查看安装文档 </span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';

/**
 * props
 * cameraIndexCode: 设备ID
 *  - string        -> 单画面
 *  - string[]      -> 多宫格
 * layout: 布局模式 '1x1' | '2x2' | '3x3'
 */
const props = defineProps({
  cameraIndexCode: {
    type: [String, Array],
    required: true
  },
  layout: {
    type: String,
    default: '1x1'
  }
});

/** 加载状态 */
type LoadStatus = 'loading' | 'success' | 'error';
const loadStatus = ref<LoadStatus>('loading');

/** DOM */
const playWndRef = ref(null);
let resizeObserver = null;

/** 插件实例 */
let oWebControl = null;
let pubKey = '';
let initCount = 0;

/** 平台配置（你可抽到 env） */
const PLATFORM_CONFIG = {
  appkey: '20275718',
  secret: 'tIdeiyrBz2YZbTFuoDWV',
  ip: '183.249.241.121',
  port: 1443
};

function initPlugin() {
  oWebControl = new window.WebControl({
    // 注意：这里必须传容器的 id 字符串，而不是 DOM 元素
    szPluginContainer: 'playWnd',
    iServicePortStart: 15900,
    iServicePortEnd: 15900,
    szClassId: '23BF3B0A-2C56-4D97-9C03-0CB103AA8F11',
    cbConnectSuccess() {
      oWebControl
        .JS_StartService('window', {
          dllPath: './VideoPluginConnect.dll'
        })
        .then(() => {
          console.log('初始化成功----', playWndRef.value);
          oWebControl.JS_SetWindowControlCallback({
            cbIntegrationCallBack
          });
          const { w, h } = getContainerSize();
          oWebControl
            .JS_CreateWnd(
              'playWnd',
              w || 1000, // 兜底，防止 0
              h || 600
            )
            .then(() => {
              loadStatus.value = 'success';
              initPlayer();
            });
        });
    },

    cbConnectError() {
      // 创建 WebControl 实例失败，尝试唤醒插件
      handleConnectFail();
    },

    cbConnectClose() {
      // 异常断开 / 关闭后，尝试重新连接
      handleConnectFail();
    }
  });
}

function handleConnectFail() {
  if (playWndRef.value) {
    // playWndRef.value.innerHTML = '插件未启动，正在尝试启动，请稍候...';
    loadStatus.value = 'loading';
  }
  try {
    window.WebControl?.JS_WakeUp('VideoWebPlugin://');
  } catch (e) {
    console.warn('唤起海康插件失败', e);
  }
  retryInit();
}

function retryInit() {
  oWebControl = null;
  initCount++;
  if (initCount < 3) {
    setTimeout(initPlugin, 3000);
  } else {
    console.error('海康插件启动失败，请检查是否已安装！');
    if (playWndRef.value) {
      // playWndRef.value.innerHTML = '插件启动失败，请检查是否安装海康视频插件！';
      loadStatus.value = 'error';
    }
  }
}

/*  初始化播放器  */
function initPlayer() {
  getPubKey(() => {
    const encryptedSecret = encrypt(PLATFORM_CONFIG.secret);
    oWebControl
      .JS_RequestInterface({
        funcName: 'init',
        argument: JSON.stringify({
          appkey: PLATFORM_CONFIG.appkey,
          secret: encryptedSecret,
          ip: PLATFORM_CONFIG.ip,
          port: PLATFORM_CONFIG.port,
          playMode: 0,
          layout: props.layout || calcLayout(),
          enableHTTPS: 1,
          encryptedFields: 'secret',
          showToolbar: 1,
          showSmart: 0,
          buttonIDs: '0,16,256,257,258,259,260,512,513,514,515,516,517,768,769' //自定义工具条按钮
        })
      })
      .then(() => {
        resize();
        startPlay();
      });
  });
}

/*  播放逻辑  */
function startPlay(forceRestart = false) {
  const codes = Array.isArray(props.cameraIndexCode) ? props.cameraIndexCode : [props.cameraIndexCode];
  console.log('startPlay 调用，设备数量:', codes.length, '设备列表:', codes, '强制重启:', forceRestart);

  if (forceRestart) {
    // 强制重启：停止所有并重新播放
    stopAll();
    setTimeout(() => {
      codes.forEach((code, index) => {
        console.log(`播放设备 ${index}:`, code);
        playCamera(code, index);
      });
    }, 100); // 给一点延迟，确保停止操作完成
  } else {
    // 增量播放：播放所有摄像头
    codes.forEach((code, index) => {
      console.log(`播放设备 ${index}:`, code);
      playCamera(code, index);
    });
  }
}

function playCamera(code, wndId) {
  if (!oWebControl || !code) return;
  // 海康插件的窗口索引可能从 1 开始，或者使用 -1 自动分配
  // 但根据测试，使用具体索引时，最后一个窗口可能无法播放
  // 所以我们使用 -1 让插件自动分配窗口
  const actualWndId = -1; // 使用 -1 让插件自动分配窗口

  console.log(`调用 startPreview - 原始wndId: ${wndId}, 实际wndId: ${actualWndId}, code: ${code}`);

  oWebControl
    .JS_RequestInterface({
      funcName: 'startPreview',
      argument: JSON.stringify({
        cameraIndexCode: code.trim(),
        streamMode: 0,
        transMode: 1,
        gpuMode: 0,
        wndId: actualWndId
      })
    })
    .then((res) => {
      console.log(`startPreview 成功 - wndId: ${actualWndId}`, res);
    })
    .catch((err) => {
      console.error(`startPreview 失败 - wndId: ${actualWndId}`, err);
    });
}

function stopAll() {
  if (!oWebControl) return;
  console.log('停止所有播放');
  oWebControl.JS_RequestInterface({
    funcName: 'stopAllPreview'
  });
}

/* 工具函数  */
function calcLayout() {
  const count = Array.isArray(props.cameraIndexCode) ? props.cameraIndexCode.length : 1;
  if (count <= 1) return '1x1';
  if (count <= 4) return '2x2';
  if (count <= 9) return '3x3';
  return '1x1';
}

function getContainerSize() {
  const el = playWndRef.value;
  if (!el) return { w: 0, h: 0 };

  return {
    w: el.clientWidth,
    h: el.clientHeight
  };
}

function resize() {
  if (!oWebControl) return;
  const { w, h } = getContainerSize();
  if (!w || !h) return;
  // 根据官方文档，JS_Resize 会调整插件窗口大小与位置
  // 在 scroll 事件触发时调用此接口，插件会自动跟随 DIV 窗口的位置变化
  try {
    oWebControl.JS_Resize(w, h);
  } catch (error) {
    console.warn('JS_Resize 调用失败', error);
  }
}

function cbIntegrationCallBack() {
  // 可按需处理插件事件
}

/*  RSA  */
function getPubKey(cb) {
  oWebControl
    .JS_RequestInterface({
      funcName: 'getRSAPubKey',
      argument: JSON.stringify({ keyLength: 1024 })
    })
    .then((res) => {
      pubKey = res.responseMsg.data;
      cb();
    });
}

function encrypt(value) {
  const encryptor = new window.JSEncrypt();
  encryptor.setPublicKey(pubKey);
  return encryptor.encrypt(value);
}

watch(
  () => [props.cameraIndexCode, props.layout],
  ([newCodes, newLayout], [oldCodes, oldLayout]) => {
    if (!oWebControl) return;
    console.log('watch 触发 - 新布局:', newLayout, '旧布局:', oldLayout);
    console.log('watch 触发 - 新设备:', newCodes, '旧设备:', oldCodes);
    console.log('当前的设备数据', props.cameraIndexCode);
    // 如果布局改变，需要设置新布局并重新播放所有视频
    if (newLayout !== oldLayout) {
      console.log('布局改变，设置新布局并重新播放');
      oWebControl
        .JS_RequestInterface({
          funcName: 'setLayout',
          argument: JSON.stringify({
            layout: newLayout
          })
        })
        .then(() => {
          startPlay(true); // 布局改变时强制重启
        });
    } else if (JSON.stringify(newCodes) !== JSON.stringify(oldCodes)) {
      // 仅设备列表改变
      const oldCodesArray = Array.isArray(oldCodes) ? oldCodes : [oldCodes];
      const newCodesArray = Array.isArray(newCodes) ? newCodes : [newCodes];

      console.log('设备列表改变 - 旧数量:', oldCodesArray.length, '新数量:', newCodesArray.length);

      // 如果是减少设备或完全替换，需要停止所有并重新播放
      if (newCodesArray.length <= oldCodesArray.length) {
        console.log('设备减少或替换，重新播放所有');
        startPlay(true);
      } else {
        // 增加设备：找出新增的设备，只播放新增的
        const newDevices = newCodesArray.filter((code, index) => {
          return index >= oldCodesArray.length || code !== oldCodesArray[index];
        });

        console.log('新增设备:', newDevices);

        // 播放新增的设备
        newDevices.forEach((code) => {
          const wndId = newCodesArray.indexOf(code);
          console.log(`播放新增设备 - wndId: ${wndId}, code: ${code}`);
          playCamera(code, wndId);
        });
      }
    }
  },
  { deep: true }
);

function openInstallDoc() {
  // public\hikPlugin\hik-plugin-install.html
  //  window.open('/public/hikPlugin/hik-plugin-install.html', '_blank');
  window.open('/hikPlugin/hik-plugin-install.html', '_blank');
}

function handleExternalResize() {
  // 使用 requestAnimationFrame 确保在下一帧执行，避免频繁调用
  if (oWebControl) {
    requestAnimationFrame(() => {
      resize();
    });
  }
}

// 处理滚动事件, 根据官方文档，scroll 事件也需要调用 JS_Resize
// 官方文档明确说明：前端海康容器div 窗口 resize、页面 scroll 事件触发时都需调此接口来调整插件窗口大小与位置
function handleScroll() {
  if (!oWebControl) return;
  // 使用节流，避免过于频繁调用
  if (!handleScroll.timer) {
    handleScroll.timer = requestAnimationFrame(() => {
      resize();
      handleScroll.timer = null;
    });
  }
}

handleScroll.timer = null;
window.addEventListener('resize', resize);
// 监听全局滚动事件, 使用捕获阶段确保能捕获到所有滚动事件（包括父容器滚动）
window.addEventListener('scroll', handleScroll, true);

/*  插件初始化  */
onMounted(async () => {
  window.addEventListener('hik-player-resize', handleExternalResize);
  await nextTick();
  initPlugin();
  resizeObserver = new ResizeObserver(() => {
    resize();
  });
  if (playWndRef.value) {
    resizeObserver.observe(playWndRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener('hik-player-resize', handleExternalResize);
  window.removeEventListener('scroll', handleScroll, true);
  resizeObserver = null;
  window.removeEventListener('resize', resize);
  if (handleScroll.timer) {
    cancelAnimationFrame(handleScroll.timer);
    handleScroll.timer = null;
  }
  if (!oWebControl) return;
  stopAll();
  oWebControl.JS_DestroyWnd();
  oWebControl.JS_Disconnect();
  oWebControl = null;
});
</script>

<style scoped lang="scss">
.hik-play-window {
  width: 100%;
  height: 100%;
  border: 1px solid #e5e5e5;
  position: relative;

  .hik-load-tip {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f172a;
    z-index: 10;

    .hik-tip-text {
      color: #fff;
      font-size: 14px;
      padding: 12px 20px;
      border-radius: 6px;
      background: rgba(0, 0, 0, 0.6);
      letter-spacing: 1px;
    }
    .hik-error {
      text-align: center;
      color: #fff;

      &-title {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 8px;
      }

      &-desc {
        font-size: 14px;
        opacity: 0.8;
        margin-bottom: 12px;
      }

      &-link {
        display: inline-block;
        color: #3b82f6;
        font-size: 14px;
        text-decoration: underline;
        cursor: pointer;

        &:hover {
          color: #60a5fa;
        }
      }
    }
  }
}
</style>
