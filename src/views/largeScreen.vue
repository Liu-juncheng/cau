<template>
  <div>
    <iframe :src="iframeSrc" frameborder="0" class="iframe"></iframe>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
const iframeSrc = ref('');
onMounted(() => {
  iframeSrc.value = process.env.NODE_ENV == 'development' ? 'http://localhost:5173/' : 'http://172.16.8.150:8208/';
  window.addEventListener('message', function (event) {
    // console.log('监听接收iframe发来的消息：', event.data);
    //   const allowedOrigin = 'http://172.16.8.150:8208';
    // if (event.origin !== allowedOrigin) {
    //   console.warn('拒绝非法来源的消息请求：', event.origin);
    //   return;
    // }
    if (event.data.type == 'GET_PARENT_LOCAL_STORAGE') {
      const loginForm = localStorage.getItem('loginForm') || {};
      const loginRes = localStorage.getItem('loginRes') || {};
      const accessToken = localStorage.getItem('accessToken') || '';
      event.source.postMessage(
        {
          type: 'PARENT_LOCAL_STORAGE',
          data: {
            loginForm,
            loginRes,
            accessToken
          }
        },
        event.origin
      );
    }
  });
});
</script>
<style scoped lang="scss">
.iframe {
  width: 100vw;
  height: 100vh;
}
</style>
