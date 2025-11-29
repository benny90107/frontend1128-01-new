<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-purple py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card card-custom">
            <div class="card-body p-5">
              <h1 class="text-center fw-bold mb-3">忘記密碼</h1>
              <p class="text-center text-muted mb-4">
                請輸入您的電子信箱,我們將發送重設密碼連結
              </p>
              
              <!-- 成功訊息 -->
              <div v-if="success" class="alert alert-success" role="alert">
                <i class="bi bi-check-circle-fill me-2"></i>
                {{ success }}
              </div>
              
              <!-- 錯誤訊息 -->
              <div v-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ error }}
              </div>
              
              <div class="mb-3">
                <label class="form-label fw-semibold">
                  <i class="bi bi-envelope me-2"></i>電子信箱
                </label>
                <input
                  v-model="email"
                  type="email"
                  class="form-control form-control-custom"
                  placeholder="your@email.com"
                  required
                />
              </div>
              
              <button
                @click="handleSubmit"
                :disabled="loading"
                class="btn btn-gradient-primary w-100 py-3 mb-3"
              >
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                {{ loading ? '發送中...' : '發送重設連結' }}
              </button>
              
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
import { ref } from 'vue';
import { userApi } from '@/api/userApi';

const email = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');

const handleSubmit = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';
  
  try {
    await userApi.forgotPassword(email.value);
    success.value = '重設密碼連結已發送至您的信箱,請查收';
    email.value = '';
  } catch (err) {
    error.value = err.response?.data?.message || '發送失敗,請檢查信箱是否正確';
  } finally {
    loading.value = false;
  }
};
</script>
