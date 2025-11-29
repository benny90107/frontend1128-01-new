<template>
  <div class="min-vh-100 bg-gradient-purple py-5">
    <div class="container">
      <div class="card card-custom">
        <div class="card-body p-4">
          <!-- 頭部 -->
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h1 class="fw-bold mb-0">登入歷史</h1>
            <div class="d-flex gap-2">
              <router-link to="/profile" class="btn btn-primary">
                <i class="bi bi-person me-2"></i>返回個人資料
              </router-link>
              <button @click="handleLogout" class="btn btn-danger">
                <i class="bi bi-box-arrow-right me-2"></i>登出
              </button>
            </div>
          </div>
          
          <!-- 載入中 -->
          <div v-if="loading" class="text-center py-5">
            <div class="spinner-custom mx-auto"></div>
            <p class="mt-3 text-muted">載入中...</p>
          </div>
          
          <!-- 登入歷史列表 -->
          <div v-else-if="history.length > 0" class="row g-3">
            <div v-for="item in history" :key="item.id" class="col-12">
              <div class="card border">
                <div class="card-body">
                  <div class="d-flex align-items-start gap-3">
                    <!-- 裝置圖示 -->
                    <div class="text-primary" style="font-size: 2rem;">
                      <i v-if="item.deviceType === 'MOBILE'" class="bi bi-phone"></i>
                      <i v-else-if="item.deviceType === 'TABLET'" class="bi bi-tablet"></i>
                      <i v-else class="bi bi-laptop"></i>
                    </div>
                    
                    <!-- 登入資訊 -->
                    <div class="flex-grow-1">
                      <div class="d-flex align-items-center gap-2 mb-2">
                        <h5 class="mb-0">{{ item.deviceType || 'Unknown Device' }}</h5>
                        <span
                          :class="['badge badge-custom', item.loginStatus === 'SUCCESS' ? 'bg-success' : 'bg-danger']"
                        >
                          {{ item.loginStatus === 'SUCCESS' ? '成功' : '失敗' }}
                        </span>
                      </div>
                      
                      <div class="text-muted small">
                        <p class="mb-1">
                          <i class="bi bi-clock me-2"></i>
                          {{ formatDate(item.loginTime) }}
                        </p>
                        <p class="mb-1">
                          <i class="bi bi-geo-alt me-2"></i>
                          {{ item.ipAddress || 'Unknown IP' }}
                        </p>
                        <p v-if="item.location" class="mb-0">
                          <i class="bi bi-pin-map me-2"></i>
                          {{ item.location }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 無資料 -->
          <div v-else class="text-center py-5">
            <i class="bi bi-inbox text-muted" style="font-size: 4rem;"></i>
            <p class="mt-3 text-muted">暫無登入歷史記錄</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { userApi } from '@/api/userApi';
import { useUserStore } from '@/store/userStore';

const router = useRouter();
const userStore = useUserStore();

const history = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    const response = await userApi.getLoginHistory();
    history.value = response.data || [];
  } catch (err) {
    console.error('獲取登入歷史失敗:', err);
  } finally {
    loading.value = false;
  }
});

const formatDate = (dateString) => {
  if (!dateString) return 'Unknown time';
  const date = new Date(dateString);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const handleLogout = () => {
  userStore.logout();
  router.push('/login');
};
</script>