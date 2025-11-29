<template>
  <div class="min-vh-100 bg-gradient-purple py-5">
    <div class="container">
      <div class="card card-custom">
        <div class="card-body p-4">
          <!-- 頭部 -->
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h1 class="h4 fw-semibold mb-3">
              <i class="bi bi-key me-2"></i>修改密碼
            </h1>
            <router-link to="/profile" class="btn btn-primary">
              <i class="bi bi-arrow-left me-2"></i>返回個人資料
            </router-link>
          </div>
          
          
          
          <div>
            <!-- 成功訊息 -->
            <div v-if="passwordSuccess" class="alert alert-success alert-dismissible fade show" role="alert">
              <i class="bi bi-check-circle-fill me-2"></i>
              {{ passwordSuccess }}
              <button type="button" class="btn-close" @click="passwordSuccess = ''"></button>
            </div>
            
            <!-- 錯誤訊息 -->
            <div v-if="passwordError" class="alert alert-danger alert-dismissible fade show" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              {{ passwordError }}
              <button type="button" class="btn-close" @click="passwordError = ''"></button>
            </div>
            
            <div class="row g-3" style="max-width: 500px;">
              <div class="col-12">
                <label class="form-label fw-semibold">目前密碼</label>
                <div class="input-group">
                  <input
                    v-model="passwordForm.currentPassword"
                    :type="showCurrentPassword ? 'text' : 'password'"
                    class="form-control form-control-custom"
                    placeholder="請輸入目前密碼"
                  />
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="showCurrentPassword = !showCurrentPassword"
                  >
                    <i :class="showCurrentPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>
              
              <div class="col-12">
                <label class="form-label fw-semibold">新密碼</label>
                <div class="input-group">
                  <input
                    v-model="passwordForm.newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    class="form-control form-control-custom"
                    placeholder="至少 6 個字元"
                  />
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                  >
                    <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
                <small class="text-muted">密碼至少需要 6 個字元</small>
              </div>
              
              <div class="col-12">
                <label class="form-label fw-semibold">確認新密碼</label>
                <div class="input-group">
                  <input
                    v-model="passwordForm.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    class="form-control form-control-custom"
                    placeholder="再次輸入新密碼"
                  />
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="showConfirmPassword = !showConfirmPassword"
                  >
                    <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>
              
              <div class="col-12">
                <button 
                  @click="handleChangePassword" 
                  :disabled="passwordLoading || !isPasswordFormValid"
                  class="btn btn-gradient-primary w-100 py-3"
                >
                  <span v-if="passwordLoading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ passwordLoading ? '處理中...' : '更新密碼' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useUserStore } from '@/store/userStore';
import { userApi } from '@/api/userApi';

const userStore = useUserStore();

// --- 密碼相關的狀態變數（【主要新增】）---

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 【新增】顯示/隱藏密碼的狀態
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// 【新增】載入和訊息狀態
const passwordLoading = ref(false);
const passwordSuccess = ref('');
const passwordError = ref('');

// 【新增】計算屬性：檢查表單是否有效
const isPasswordFormValid = computed(() => {
  const form = passwordForm.value;
  // 檢查所有欄位是否填寫
  const allFieldsFilled = form.currentPassword && form.newPassword && form.confirmPassword;
  
  // 檢查新密碼是否符合長度要求 (至少 6 個字元)
  const isNewPasswordLongEnough = form.newPassword.length >= 6;
  
  // 檢查新密碼與確認密碼是否匹配
  const passwordsMatch = form.newPassword === form.confirmPassword;
  
  // 檢查新密碼是否與目前密碼不同
  const passwordsAreDifferent = form.newPassword !== form.currentPassword;

  // 只有當所有條件都滿足時，按鈕才啟用
  return allFieldsFilled && isNewPasswordLongEnough && passwordsMatch && passwordsAreDifferent;
});


// 修改密碼的處理函式
const handleChangePassword = async () => {
  // 清除之前的訊息
  passwordSuccess.value = '';
  passwordError.value = '';
  
  // 注意：大部分前端驗證（例如長度、是否匹配、是否相同）已經包含在 isPasswordFormValid 中，
  // 但我們保留明確的錯誤訊息邏輯。如果 isPasswordFormValid 為 false，這個函式理論上不會被觸發，
  // 除非按鈕的 disabled 屬性沒有正確設定。為了安全，保留檢查。

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = '新密碼與確認密碼不符';
    return;
  }
  
  if (passwordForm.value.newPassword.length < 6) {
    passwordError.value = '新密碼至少需要 6 個字元';
    return;
  }
  
  if (passwordForm.value.newPassword === passwordForm.value.currentPassword) {
    passwordError.value = '新密碼不能與目前密碼相同';
    return;
  }
  
  passwordLoading.value = true;
  
  try {
    await userApi.changePassword(passwordForm.value);
    
    // 成功
    passwordSuccess.value = '密碼修改成功!';
    
    // 清空表單
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
    
    // 3秒後自動清除成功訊息
    setTimeout(() => {
      passwordSuccess.value = '';
    }, 3000);
    
  } catch (err) {
    console.error('修改密碼失敗:', err);
    passwordError.value = err.response?.data?.message || '修改密碼失敗,請檢查目前密碼是否正確';
  } finally {
    passwordLoading.value = false;
  }
};
</script>

<style scoped>
.tracking-widest {
  letter-spacing: 0.5em;
}
</style>
