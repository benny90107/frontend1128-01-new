<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-purple py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card card-custom">
            <div class="card-body p-5">
              <h1 class="text-center fw-bold mb-4">會員註冊</h1>
              
              <!-- 錯誤訊息 -->
              <div v-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ error }}
              </div>
              
              <div class="row g-3">
                <!-- 用戶名稱 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-person me-2"></i>用戶名稱
                  </label>
                  <input
                    v-model="form.userName"
                    type="text"
                    class="form-control form-control-custom"
                    required
                  />
                </div>
                
                <!-- 帳號 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-person-badge me-2"></i>帳號
                  </label>
                  <input
                    v-model="form.account"
                    type="text"
                    class="form-control form-control-custom"
                    required
                  />
                </div>
                
                <!-- 電子信箱 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-envelope me-2"></i>電子信箱
                  </label>
                  <input
                    v-model="form.email"
                    type="email"
                    class="form-control form-control-custom"
                    required
                  />
                </div>
                
                <!-- 生日 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-calendar me-2"></i>生日
                  </label>
                  <input
                    v-model="form.birthday"
                    type="date"
                    class="form-control form-control-custom"
                  />
                </div>
                
                <!-- 性別 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold d-block">性別</label>
                  <div class="form-check form-check-inline">
                    <input
                      v-model="form.gender"
                      class="form-check-input"
                      type="radio"
                      value="male"
                      id="male"
                    />
                    <label class="form-check-label" for="male">男性</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input
                      v-model="form.gender"
                      class="form-check-input"
                      type="radio"
                      value="female"
                      id="female"
                    />
                    <label class="form-check-label" for="female">女性</label>
                  </div>
                </div>
                
                <!-- 密碼 -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-lock me-2"></i>密碼
                  </label>
                  <input
                    v-model="form.password"
                    type="password"
                    class="form-control form-control-custom"
                    required
                  />
                </div>
                
                <!-- 確認密碼 -->
                <div class="col-12">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-lock-fill me-2"></i>確認密碼
                  </label>
                  <input
                    v-model="form.confirmPassword"
                    type="password"
                    class="form-control form-control-custom"
                    required
                  />
                </div>
              </div>
              
              <button
                @click="handleSubmit"
                :disabled="loading"
                class="btn btn-gradient-primary w-100 py-3 mt-4"
              >
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                {{ loading ? '註冊中...' : '註冊' }}
              </button>
              
              <div class="text-center mt-4">
                <span class="text-muted">已經有帳號?</span>
                <router-link to="/login" class="text-decoration-none fw-semibold ms-2">
                  立即登入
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
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';

const router = useRouter();
const userStore = useUserStore();

const form = ref({
  userName: '',
  account: '',
  email: '',
  password: '',
  confirmPassword: '',
  gender: '',
  birthday: ''
});

const loading = ref(false);
const error = ref('');

const handleSubmit = async () => {
  error.value = ''; // 清除舊錯誤

  // 1. 檢查密碼是否一致
  if (form.value.password !== form.value.confirmPassword) {
    error.value = '密碼與確認密碼不符';
    return;
  }

  // 2. 【新增】檢查帳號是否有標點符號 (前端先擋第一層)
  // 這邊的正則要跟後端 Java 的 @Pattern 一致
  const accountRegex = /^[a-zA-Z0-9]+$/;
  if (!accountRegex.test(form.value.account)) {
    error.value = '帳號只能包含英文字母和數字，不可包含標點符號';
    return;
  }

  loading.value = true;
  
  try {
    await userStore.register(form.value);
    alert('註冊成功!請登入');
    router.push('/login');
  } catch (err) {
    // 3. 【優化】處理後端回傳的錯誤
    // 假設後端 ApiResponse 結構是 { success: false, message: "...", data: { field: "error" } }
    const resData = err.response?.data;
    
    if (resData?.data && typeof resData.data === 'object') {
      // 如果是驗證錯誤 (Map<String, String>)，取出第一個錯誤訊息顯示
      // 例如：{"account": "帳號只能包含..."}
      const firstErrorKey = Object.keys(resData.data)[0];
      error.value = resData.data[firstErrorKey];
    } else {
      // 如果是一般錯誤 (如 message: "帳號已存在")
      error.value = resData?.message || '註冊失敗，請稍後再試';
    }
  } finally {
    loading.value = false;
  }
};
</script>