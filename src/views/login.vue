<template>
  <div class="login">
    <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
      <div class="title-box">
        <h3 class="title">{{ title }}</h3>
      </div>

      <el-form-item prop="username">
        <el-input v-model="loginForm.username" type="text" size="large" auto-complete="off" :placeholder="proxy.$t('login.username')">
          <template #prefix><svg-icon icon-class="user" class="el-input__icon input-icon" /></template>
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          size="large"
          :placeholder="proxy.$t('login.password')"
          @keyup.enter="handleLogin"
          :type="isProd ? 'text' : 'password'"
          :auto-complete="isProd ? 'new-password' : 'current-password'"
          class="pwd"
        >
          <template #prefix><svg-icon icon-class="password" class="el-input__icon input-icon" /></template>
          <template #suffix v-if="isProd">
            <el-icon class="pwd-icon" @click="hiddenPwd">
              <View />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item v-if="captchaEnabled" prop="code">
        <el-input
          v-model="loginForm.code"
          size="large"
          auto-complete="off"
          :placeholder="proxy.$t('login.code')"
          style="width: 63%"
          @keyup.enter="handleLogin"
        >
          <template #prefix><svg-icon icon-class="validCode" class="el-input__icon input-icon" /></template>
        </el-input>
        <div class="login-code">
          <img :src="codeUrl" class="login-code-img" @click="getCode" width="100%" />
        </div>
      </el-form-item>
      <el-form-item style="width: 100%">
        <el-button :loading="loading" size="large" type="primary" style="width: 100%" @click.prevent="handleLogin">
          <span v-if="!loading">{{ proxy.$t('login.login') }}</span>
          <span v-else>{{ proxy.$t('login.logging') }}</span>
        </el-button>
        <div v-if="register" style="float: right">
          <router-link class="link-type" :to="'/register'">{{ proxy.$t('login.switchRegisterPage') }}</router-link>
        </div>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <!-- <div class="el-login-footer">
      <div>Copyright © 2025 三优生物医药（上海）有限公司 All Rights Reserved</div>
      <div>Powered by 嘉兴易慧科技有限公司</div>
      <div>{{ version }}</div>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { getCodeImg, getTenantList, getErpCodeImg } from '@/api/login';
import { authBinding } from '@/api/system/social/auth';
import { useUserStore } from '@/store/modules/user';
import { LoginData, TenantVO } from '@/api/types';
import { to } from 'await-to-js';
import { HttpStatus } from '@/enums/RespEnum';
import { useI18n } from 'vue-i18n';
const version = import.meta.env.VITE_APP_VERSION as string | undefined;
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const title = import.meta.env.VITE_APP_TITLE;
const userStore = useUserStore();
const router = useRouter();
const { t } = useI18n();
const captchaKey = ref('');
const showPwd = ref(false);

const loginForm = ref<LoginData>({
  tenantId: '000000',
  username: 'admin',
  password: '',
  rememberMe: false,
  code: '',
  grantType: 'password'
} as LoginData);

const loginRules: ElFormRules = {
  username: [{ required: true, trigger: 'blur', message: t('login.rule.username.required') }],
  password: [{ required: true, trigger: 'blur', message: t('login.rule.password.required') }],
  code: [{ required: true, trigger: 'change', message: t('login.rule.code.required') }]
};

const codeUrl = ref('');
const loading = ref(false);
// 验证码开关
const captchaEnabled = ref(true);

// 注册开关
const register = ref(false);
const redirect = ref('/largeScreen');
const loginRef = ref<ElFormInstance>();

watch(
  () => router.currentRoute.value,
  (newRoute: any) => {
    redirect.value = newRoute.query && newRoute.query.redirect && decodeURIComponent(newRoute.query.redirect);
  },
  { immediate: true }
);
// 跳转到首页得方法
// const handleLogin = () => {
//   loginRef.value?.validate(async (valid: boolean, fields: any) => {
//     if (valid) {
//       loading.value = true;
//       //普通登录和erp登录
//       let params = {};
//       if (loginForm.value.grantType === 'password') {
//         params = {
//           ...loginForm.value
//         };
//       } else {
//         params = {
//           username: loginForm.value.username,
//           password: loginForm.value.password,
//           tenantId: '000000',
//           captchaCode: loginForm.value.code,
//           grantType: loginForm.value.grantType,
//           captchaKey: captchaKey.value
//         };
//       }
//       // 调用action的登录方法
//       const [err] = await to(userStore.login(params as any));
//       if (!err) {
//         const redirectUrl = redirect.value || '/';
//         await router.push(redirectUrl);
//         loading.value = false;
//       } else {
//         loading.value = false;
//         // 重新获取验证码
//         if (captchaEnabled.value) {
//           await getCode();
//         }
//       }
//     } else {
//       console.log('error submit!', fields);
//     }
//   });
// };
const handleLogin = () => {
  loginRef.value?.validate(async (valid: boolean, fields: any) => {
    if (valid) {
      loading.value = true;
      //普通登录和erp登录
      let params = {};
      if (loginForm.value.grantType === 'password') {
        params = {
          ...loginForm.value
        };
      } else {
        params = {
          username: loginForm.value.username,
          password: loginForm.value.password,
          tenantId: '000000',
          captchaCode: loginForm.value.code,
          grantType: loginForm.value.grantType,
          captchaKey: captchaKey.value
        };
      }
      // 缓存登录填写得信息 勿删，大屏用
      localStorage.setItem('loginForm', JSON.stringify(params));
      // 调用action的登录方法
      const [err] = await to(userStore.login(params as any));
      if (!err) {
        const redirectUrl = redirect.value || '/largeScreen';
        await router.push(redirectUrl);
        loading.value = false;
      } else {
        loading.value = false;
        // 重新获取验证码
        if (captchaEnabled.value) {
          await getCode();
        }
      }
    } else {
      console.log('error submit!', fields);
    }
  });
}; /**
 * 获取验证码
 */
const getCode = async () => {
  if (loginForm.value.grantType === 'password') {
    const res = await getCodeImg();
    const { data } = res;
    captchaEnabled.value = data.captchaEnabled === undefined ? true : data.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = 'data:image/gif;base64,' + data.img;
      loginForm.value.uuid = data.uuid;
    }
  } else {
    await getErpCode();
  }
};

/**
 *  @description 获取Erp 取验证码
 */
const getErpCode = async () => {
  const res = await getErpCodeImg();
  const { data } = res;
  if (data) {
    codeUrl.value = res.data.data?.image;
    captchaKey.value = res.data.data.key;
    console.log('erp登录验证码', res.data.data);
  }
};

// 控制密码的显示与隐藏
const hiddenPwd = () => {
  showPwd.value = !showPwd.value;
  if (showPwd.value) {
    document.getElementsByClassName('pwd')[0].style.webkitTextSecurity = 'none';
  } else {
    document.getElementsByClassName('pwd')[0].style.webkitTextSecurity = 'disc';
  }
};
/**
 * 生产环境不允许密码填充
 */
const isProd = computed(() => {
  return window.location.origin === import.meta.env.VITE_APP_BASE_URL;
});

onMounted(() => {
  getCode();
});
</script>

<style lang="scss" scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-image: url('../assets/images/login-background.jpg');
  background-size: cover;
}

.title-box {
  display: flex;

  .title {
    margin: 0px auto 30px auto;
    text-align: center;
    color: #707070;
  }

  :deep(.lang-select--style) {
    line-height: 0;
    color: #7483a3;
  }
}

.login-form {
  border-radius: 6px;
  background: #ffffff;
  width: 440px;
  padding: 25px 25px 5px 25px;
  z-index: 1;
  .el-input {
    height: 40px;
    input {
      height: 40px;
    }
  }

  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 0px;
  }

  .pwd {
    -webkit-text-security: disc;
  }
  :deep(.el-input__suffix) {
    -webkit-text-security: none;
  }
}

.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}

.login-code {
  width: 36%;
  height: 40px;
  float: right;

  img {
    cursor: pointer;
    vertical-align: middle;
  }
}

.el-login-footer {
  height: 50px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial, serif;
  font-size: 12px;
  letter-spacing: 1px;
}

.el-login-footer div {
  margin-bottom: 4px;
}

.login-code-img {
  height: 40px;
  padding-left: 12px;
}
</style>
