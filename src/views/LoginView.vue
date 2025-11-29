<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-purple py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card card-custom">
            <div class="card-body p-5">
              <h1 class="text-center fw-bold mb-4">會員登入</h1>

              <div class="text-start mb-4">
                <router-link to="/" class="btn btn-outline-secondary btn-sm">
                  <i class="bi bi-arrow-left-short me-1"></i>
                  回首頁
                </router-link>
              </div>
              
              <div v-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ error }}
              </div>
              
              <div class="mb-3">
                <label class="form-label fw-semibold">
                  <i class="bi bi-person me-2"></i>帳號
                </label>
                <input
                  v-model="form.account"
                  type="text"
                  class="form-control form-control-custom"
                  placeholder="請輸入帳號"
                  required
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label fw-semibold">
                  <i class="bi bi-lock me-2"></i>密碼
                </label>
                <div class="input-group">
                  <input
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control form-control-custom"
                    placeholder="請輸入密碼"
                    required
                  />
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="showPassword = !showPassword"
                  >
                    <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>
              
              <div v-if="requireTwoFa" class="mb-3">
                <label class="form-label fw-semibold">
                  <i class="bi bi-shield-check me-2"></i>雙因素驗證碼
                </label>
                <input
                  v-model="form.twoFaCode"
                  type="text"
                  maxlength="6"
                  class="form-control form-control-custom text-center fs-4 tracking-widest"
                  placeholder="000000"
                />
              </div>
              
              <div class="mb-3">
                <router-link to="/forgot-password" class="text-decoration-none small">
                  忘記密碼?
                </router-link>
              </div>
              
              <button
                @click="handleLogin"
                :disabled="loading"
                class="btn btn-gradient-primary w-100 py-3 mb-3"
              >
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                {{ loading ? '登入中...' : '登入' }}
              </button>
              
              <div class="position-relative my-4">
                <hr>
                <span class="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">
                  或使用第三方登入
                </span>
              </div>
              
              <div class="row g-2 justify-content-center">
                <div class="col-6">
                  <button @click="handleOAuthLogin('google')" class="btn btn-outline-secondary w-100">
                    <i class="bi bi-google me-2"></i>Google
                  </button>
                </div>
              </div>
              
              <div class="text-center mt-4">
                <span class="text-muted">還沒有帳號?</span>
                <router-link to="/register" class="text-decoration-none fw-semibold ms-2">
                  立即註冊
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// ... (script setup 保持不變)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';

const router = useRouter();
const userStore = useUserStore();

const form = ref({
  account: '',
  password: '',
  twoFaCode: ''
});

const loading = ref(false);
const error = ref('');
const showPassword = ref(false);
const requireTwoFa = ref(false);

const handleLogin = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const response = await userStore.login(form.value);
    
    if (response.data.twoFaRequired && !form.value.twoFaCode) {
      requireTwoFa.value = true;
      error.value = '請輸入雙因素驗證碼';
    } else {
      const redirect = router.currentRoute.value.query.redirect || '/profile';
      router.push(redirect);
    }
  } catch (err) {
    error.value = err.response?.data?.message || '登入失敗';
  } finally {
    loading.value = false;
  }
};

const handleOAuthLogin = (provider) => {
  window.location.href = `http://localhost:8080/oauth2/authorization/${provider}`;
};
</script>