<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center py-5" 
       style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card shadow-lg border-0 rounded-4">
            <div class="card-body p-5">
              <h1 class="text-center fw-bold mb-3">重設密碼</h1>
              <p class="text-center text-muted mb-4">
                請輸入您的新密碼
              </p>
              
              <!-- 成功訊息 -->
              <div v-if="success" class="alert alert-success d-flex align-items-center" role="alert">
                <i class="bi bi-check-circle-fill me-2"></i>
                <div class="flex-grow-1">
                  {{ success }}
                </div>
              </div>
              <div v-if="success" class="text-center mb-3">
                <router-link to="/login" class="btn btn-success">
                  <i class="bi bi-box-arrow-in-right me-2"></i>前往登入
                </router-link>
              </div>
              
              <!-- 錯誤訊息 -->
              <div v-if="error" class="alert alert-danger d-flex align-items-center" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                <div>{{ error }}</div>
              </div>
              
              <!-- 重設密碼表單 -->
              <form v-if="!success" @submit.prevent="handleSubmit">
                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-lock me-2"></i>新密碼
                  </label>
                  <input
                    v-model="newPassword"
                    type="password"
                    class="form-control form-control-lg"
                    placeholder="請輸入新密碼"
                    required
                    minlength="6"
                  />
                  <small class="text-muted">密碼至少需要 6 個字元</small>
                </div>
                
                <div class="mb-4">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-lock-fill me-2"></i>確認新密碼
                  </label>
                  <input
                    v-model="confirmPassword"
                    type="password"
                    class="form-control form-control-lg"
                    placeholder="請再次輸入新密碼"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  :disabled="loading"
                  class="btn btn-primary btn-lg w-100 fw-bold mb-3"
                  style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border: none;"
                >
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ loading ? '處理中...' : '確認重設' }}
                </button>
              </form>
              
              <div class="text-center">
                <router-link to="/login" class="text-decoration-none">
                  <i class="bi bi-arrow-left me-2"></i>返回登入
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
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { userApi } from '@/api/userApi';

const route = useRoute();
const router = useRouter();

const token = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');

onMounted(() => {
  // 從 URL 取得 token
  token.value = route.query.token || '';
  
  if (!token.value) {
    error.value = '無效的重設連結';
  }
});

const handleSubmit = async () => {
  error.value = '';
  
  // 驗證密碼
  if (newPassword.value.length < 6) {
    error.value = '密碼至少需要 6 個字元';
    return;
  }
  
  if (newPassword.value !== confirmPassword.value) {
    error.value = '兩次輸入的密碼不一致';
    return;
  }
  
  loading.value = true;
  
  try {
    const response = await userApi.resetPassword({
      token: token.value,
      newPassword: newPassword.value
    });
    
    // response 已經是 { success: true, message: "密碼已重設", data: null }
    console.log('後端回應:', response);
    
    if (response && response.success) {
      success.value = response.message || '密碼重設成功!請使用新密碼登入';
      newPassword.value = '';
      confirmPassword.value = '';
      
      // 3 秒後自動跳轉到登入頁
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } else {
      // 如果沒有 success 欄位,但也沒報錯,就當作成功
      success.value = response?.message || '密碼重設成功!請使用新密碼登入';
      newPassword.value = '';
      confirmPassword.value = '';
      
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    }
    
  } catch (err) {
    console.error('重設密碼錯誤:', err);
    // 處理錯誤訊息
    if (err.response?.data?.message) {
      error.value = err.response.data.message;
    } else if (err.message) {
      error.value = err.message;
    } else {
      error.value = '重設失敗,連結可能已過期';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* 只保留漸層背景,其他都用 Bootstrap */
</style>