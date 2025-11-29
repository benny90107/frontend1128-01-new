<template>
  <div class="min-vh-100 bg-gradient-purple py-5">
    <div class="container">
      <div class="card card-custom">
        <div class="card-body p-4">

          <div class="d-flex justify-content-between align-items-center mb-4">
            <h1 class="fw-bold mb-0">個人資料</h1>
            <div class="d-flex gap-2">
              <router-link to="/settings" class="btn btn-secondary">
                <i class="bi bi-gear me-2"></i> 修改密碼
              </router-link>
              <button @click="handleLogout" class="btn btn-danger">
                <i class="bi bi-box-arrow-right me-2"></i> 登出
              </button>
            </div>
          </div>
          
          <div v-if="userStore.loading" class="text-center py-5">
            <div class="spinner-custom mx-auto"></div>
            <p class="mt-3 text-muted">載入中...</p>
          </div>
          
          <div v-else-if="userStore.user">
            
            <div class="d-flex justify-content-between align-items-center gap-4 mb-4 p-4 bg-light rounded">
              
              <div class="d-flex align-items-center gap-4">
                <div class="position-relative">
                  <div v-if="!userStore.user.profilePhotoUrl || userStore.user.profilePhotoUrl === 'Default profile photo url'" class="avatar">
                    {{ userStore.user.userName?.charAt(0).toUpperCase() }}
                  </div>
                  <img 
                    v-else 
                    :src="userStore.user.profilePhotoUrl?.startsWith('http') 
                      ? userStore.user.profilePhotoUrl 
                      //三元運算子
                      : `http://localhost:8080/${userStore.user.profilePhotoUrl.startsWith('/') ? userStore.user.profilePhotoUrl.slice(1) : userStore.user.profilePhotoUrl}`" 
                    :alt="userStore.user.userName"
                    class="rounded-circle object-fit-cover"
                    style="width: 5rem; height: 5rem;"
                    @error="handleImageError"
                  />
                  
                  <label class="position-absolute bottom-0 end-0 btn btn-primary btn-sm rounded-circle p-2" style="cursor: pointer;">
                    <i class="bi bi-camera-fill"></i>
                    <input 
                      type="file" 
                      class="d-none" 
                      @change="handleUploadPhoto" 
                      accept="image/*"
                      ref="fileInput"
                    />
                  </label>
                  
                  <div v-if="uploadProgress > 0 && uploadProgress < 100" 
                      class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 rounded-circle">
                    <span class="text-white fw-bold">{{ uploadProgress }}%</span>
                  </div>
                </div>
                
                <div>
                  <h2 class="fw-bold mb-1">{{ userStore.user.userName }}</h2>
                  <p class="text-muted mb-2">{{ userStore.user.email }}</p>
                </div>
              </div>
              
              <div>
                <button class="btn btn-outline-primary" data-bs-toggle="modal" data-bs-target="#editProfileModal">
                  <i class="bi bi-pencil-square me-2"></i> 編輯資料
                </button>
              </div>
            </div>
            <div v-if="uploadMessage.text" 
                 :class="['alert alert-dismissible fade show', uploadMessage.type === 'success' ? 'alert-success' : 'alert-danger']" 
                 role="alert">
              <i :class="['bi me-2', uploadMessage.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill']"></i>
              {{ uploadMessage.text }}
              <button type="button" class="btn-close" @click="uploadMessage.text = ''"></button>
            </div>
            
            </div>
        </div>
      </div>
    </div>
  </div>
  
  <div class="modal fade" id="editProfileModal" tabindex="-1" aria-labelledby="editProfileModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title fw-bold" id="editProfileModalLabel">編輯個人資料</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div v-if="updateMessage.text" 
               :class="['alert alert-dismissible fade show', updateMessage.type === 'success' ? 'alert-success' : 'alert-danger']" 
               role="alert">
            <i :class="['bi me-2', updateMessage.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill']"></i>
            {{ updateMessage.text }}
            <button type="button" class="btn-close" @click="updateMessage.text = ''"></button>
          </div>
          
          <div class="row g-3">
            <div class="col-md-12">
              <label class="form-label fw-semibold">用戶名稱</label>
              <input v-model="form.userName" type="text" class="form-control form-control-custom"/>
            </div>
            
            <div class="col-md-12">
              <label class="form-label fw-semibold">電子信箱</label>
              <input v-model="form.email" type="email" class="form-control form-control-custom"/>
            </div>
            
            <div class="col-md-12">
              <label class="form-label fw-semibold">生日</label>
              <input v-model="form.birthday" type="date" class="form-control form-control-custom"/>
            </div>
            
            <div class="col-md-12">
              <label class="form-label fw-semibold">性別</label>
              <select v-model="form.gender" class="form-select form-control-custom">
                <option :value="1">男性</option>
                <option :value="0">女性</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">關閉</button>
          <button
            @click="handleUpdate"
            :disabled="updating"
            class="btn btn-gradient-primary"
          >
            <span v-if="updating" class="spinner-border spinner-border-sm me-2"></span>
            {{ updating ? '更新中...' : '儲存變更' }}
          </button>
        </div>
      </div>
    </div>
  </div>
  </template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';
// import { userApi } from '@/api/userApi'; // userApi 在這裡沒有直接使用，可以註釋掉

const router = useRouter();
const userStore = useUserStore();

// 響應式狀態 (用於編輯表單)
const form = ref({
  userName: '',
  email: '',
  birthday: '',
  gender: 1
});
const updating = ref(false); // 更新狀態
// ❗ 新增：用於 Modal 內部的更新訊息提示 ❗
const updateMessage = ref({ type: '', text: '' }); 

// 頭像上傳相關狀態
const uploadProgress = ref(0);
const uploadMessage = ref({ type: '', text: '' }); // 用於主要頁面 (頭像上傳)
const fileInput = ref(null); 

// ## 生命周期鉤子
onMounted(async () => {
  // 確保用戶資料已載入
  if (!userStore.user) {
    await userStore.fetchProfile();
  }
  
  // 初始化表單數據
  if (userStore.user) {
    // 複製資料到 form.value，以便在彈出視窗中編輯，不會影響主頁顯示
    Object.assign(form.value, {
      userName: userStore.user.userName,
      email: userStore.user.email,
      birthday: userStore.user.birthday,
      gender: userStore.user.gender
    });
  }
});

// ## 核心方法

// 處理頭像上傳 (邏輯保持不變)
const handleUploadPhoto = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  console.log('📸 選擇的檔案:', file.name, file.size, file.type);
  
  // 前端檔案驗證 (類型與大小)
  if (!file.type.startsWith('image/')) {
    uploadMessage.value = { type: 'error', text: '只能上傳圖片檔案' };
    return;
  }
  if (file.size > 5 * 1024 * 1024) { // 5MB 限制
    uploadMessage.value = { type: 'error', text: '檔案大小不能超過 5MB' };
    return;
  }
  
  uploadProgress.value = 0;
  uploadMessage.value = { type: '', text: '' };
  
  try {
    const formData = new FormData();
    formData.append('file', file); // 鍵名必須為 'file'
    const token = localStorage.getItem('token');
    if (!token) throw new Error('未登入');
    
    // 手動發送請求
    const response = await fetch('http://localhost:8080/api/users/upload-photo', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}` 
      },
      body: formData
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || '上傳失敗');
    }
    
    // 上傳成功
    uploadProgress.value = 100;
    uploadMessage.value = { type: 'success', text: '頭像上傳成功!' };
    await userStore.fetchProfile(); // 重新獲取新 URL
    
    if (fileInput.value) fileInput.value.value = ''; // 清空 input
    
    setTimeout(() => {
      uploadMessage.value = { type: '', text: '' };
      uploadProgress.value = 0;
    }, 3000);
    
  } catch (err) {
    console.error('❌ 上傳失敗:', err);
    uploadProgress.value = 0;
    uploadMessage.value = { type: 'error', text: err.message || '上傳失敗,請稍後再試' };
    if (fileInput.value) fileInput.value.value = '';
  }
};

// 處理圖片載入錯誤 (保持不變)
const handleImageError = (e) => {
  console.error('圖片載入失敗:', e.target.src);
  e.target.style.display = 'none';
};

// 更新個人資料 (更新後將使用 Modal 內部的 updateMessage)
const handleUpdate = async () => {
  updating.value = true;
  updateMessage.value = { type: '', text: '' };
  try {
    // 1. 執行更新
    await userStore.updateProfile(form.value);
    
    // 2. [新增這行] 更新完文字資料後，重新抓取一次完整的個人資料 (包含頭像 URL)
    await userStore.fetchProfile(); 
    
    // 3. 同步表單資料
    if (userStore.user) {
        Object.assign(form.value, {
          userName: userStore.user.userName,
          email: userStore.user.email,
          birthday: userStore.user.birthday,
          gender: userStore.user.gender
        });
    }
    
    updateMessage.value = { type: 'success', text: '資料更新成功!' };
    setTimeout(() => { updateMessage.value = { type: '', text: '' }; }, 3000);
  } catch (err) {
    console.error('❌ 更新失敗:', err);
    updateMessage.value = { type: 'error', text: err.message || '更新失敗, 請檢查輸入或稍後再試' };
  } finally {
    updating.value = false;
  }
};

// 登出 (保持不變)
const handleLogout = () => {
  userStore.logout();
  router.push('/login');
};
</script>

<style scoped>
/* 自定義頭像樣式 (保持不變) */
.avatar {
  width: 5rem;
  height: 5rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #c084fc 0%, #f472b6 100%); 
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  color: white;
}

.object-fit-cover {
  object-fit: cover;
}

/* 按鈕漸變色 (假設 btn-gradient-primary 已在全局定義) */
/* 如果沒有，請添加以下樣式以保持更新按鈕的風格 */
.btn-gradient-primary {
    background: linear-gradient(45deg, #c084fc, #f472b6);
    border: none;
    color: white;
}
.btn-gradient-primary:hover {
    filter: brightness(1.1);
}
</style>