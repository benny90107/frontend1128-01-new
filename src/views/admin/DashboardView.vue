<template>
  <div class="dashboard py-4 mt-5">
    <h1 class="mb-4">
      <i class="bi bi-speedometer2 me-2"></i>
      系統儀表板
    </h1>
    
    <!-- 載入中 -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">載入中...</span>
      </div>
    </div>
    
    <!-- 統計卡片 -->
    <div v-else>
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted mb-2">總用戶數</h6>
                  <h2 class="mb-0">{{ statistics.totalUsers }}</h2>
                </div>
                <div class="bg-primary bg-opacity-10 p-3 rounded">
                  <i class="bi bi-people fs-2 text-primary"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted mb-2">總角色數</h6>
                  <h2 class="mb-0">{{ statistics.totalRoles }}</h2>
                </div>
                <div class="bg-success bg-opacity-10 p-3 rounded">
                  <i class="bi bi-shield-lock fs-2 text-success"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted mb-2">管理員數</h6>
                  <h2 class="mb-0">{{ adminCount }}</h2>
                </div>
                <div class="bg-warning bg-opacity-10 p-3 rounded">
                  <i class="bi bi-person-badge fs-2 text-warning"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted mb-2">一般用戶</h6>
                  <h2 class="mb-0">{{ normalUserCount }}</h2>
                </div>
                <div class="bg-info bg-opacity-10 p-3 rounded">
                  <i class="bi bi-person fs-2 text-info"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 用戶角色分布 -->
      <div class="row g-4">
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="bi bi-pie-chart me-2"></i>
                用戶角色分布
              </h5>
            </div>
            <div class="card-body">
              <div v-if="statistics.usersByRole" class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>角色名稱</th>
                      <th>用戶數量</th>
                      <th>百分比</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(count, roleName) in statistics.usersByRole" :key="roleName">
                      <td>
                        <span class="badge" :class="getRoleBadgeClass(roleName)">
                          {{ roleName }}
                        </span>
                      </td>
                      <td>{{ count }}</td>
                      <td>
                        <div class="progress" style="height: 20px;">
                          <div 
                            class="progress-bar" 
                            :class="getRoleProgressClass(roleName)"
                            :style="{ width: (count / statistics.totalUsers * 100) + '%' }"
                          >
                            {{ Math.round(count / statistics.totalUsers * 100) }}%
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 快速操作 -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="bi bi-lightning me-2"></i>
                快速操作
              </h5>
            </div>
            <div class="card-body">
              <div class="d-grid gap-3">
                <router-link 
                  v-if="userStore.hasPermission('USER_VIEW') || userStore.isSuperAdmin"
                  to="/admin/users" 
                  class="btn btn-outline-primary btn-lg text-start"
                >
                  <i class="bi bi-people me-2"></i>
                  管理用戶
                </router-link>
                
                <router-link 
                  v-if="userStore.hasPermission('ROLE_VIEW') || userStore.isSuperAdmin"
                  to="/admin/roles" 
                  class="btn btn-outline-success btn-lg text-start"
                >
                  <i class="bi bi-shield-lock me-2"></i>
                  管理角色
                </router-link>
                
                <router-link 
                  v-if="userStore.hasPermission('ROLE_VIEW') || userStore.isSuperAdmin"
                  to="/admin/permissions" 
                  class="btn btn-outline-info btn-lg text-start"
                >
                  <i class="bi bi-key me-2"></i>
                  查看權限
                </router-link>
                
                <router-link 
                  to="/profile" 
                  class="btn btn-outline-secondary btn-lg text-start"
                >
                  <i class="bi bi-person me-2"></i>
                  個人資料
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
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '@/store/userStore';
import { userManageApi } from '@/api/userManageApi';

const userStore = useUserStore();
const loading = ref(true);
const statistics = ref({
  totalUsers: 0,
  totalRoles: 0,
  usersByRole: {}
});

const adminCount = computed(() => {
  const superAdminCount = statistics.value.usersByRole?.SUPER_ADMIN || 0;
  const adminCount = statistics.value.usersByRole?.ADMIN || 0;
  return superAdminCount + adminCount;
});

const normalUserCount = computed(() => {
  const userCount = statistics.value.usersByRole?.USER || 0;
  const guestCount = statistics.value.usersByRole?.GUEST || 0;
  return userCount + guestCount;
});

const getRoleBadgeClass = (roleName) => {
  const classes = {
    'SUPER_ADMIN': 'bg-danger',
    'ADMIN': 'bg-warning',
    'USER': 'bg-primary',
    'GUEST': 'bg-secondary'
  };
  return classes[roleName] || 'bg-info';
};

const getRoleProgressClass = (roleName) => {
  const classes = {
    'SUPER_ADMIN': 'bg-danger',
    'ADMIN': 'bg-warning',
    'USER': 'bg-primary',
    'GUEST': 'bg-secondary'
  };
  return classes[roleName] || 'bg-info';
};

const fetchStatistics = async () => {
  loading.value = true;
  try {
    const response = await userManageApi.getStatistics();
    if (response.success) {
      statistics.value = response.data;
    }
  } catch (error) {
    console.error('獲取統計資訊失敗:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchStatistics();
});
</script>

<style scoped>
.card {
  transition: transform 0.2s;
}

.card:hover {
  transform: translateY(-5px);
}

.progress {
  border-radius: 10px;
}

.progress-bar {
  border-radius: 10px;
}
</style>