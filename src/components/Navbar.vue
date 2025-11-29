<template>
  <nav class="navbar navbar-expand-lg navbar-light shadow-sm fixed-top" :class="navbarClass">
    <div class="container-fluid">
      <router-link to="/" class="navbar-brand">
    
        🌍去哪
      </router-link>
      
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      
      <div class="collapse navbar-collapse" id="navbarNav">
        <!-- 左側選單 -->
        <ul class="navbar-nav me-auto">
          <!-- 管理後台 dropdown -->
          <li v-if="isLoggedIn && (userStore.isSuperAdmin || userStore.isAdmin ||userStore.hasPermission('USER_VIEW'))" 
              class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" 
               href="#" 
               role="button" 
               @click.prevent="toggleAdminDropdown"
               :aria-expanded="adminDropdownOpen">
              <i class="bi bi-shield-check me-1"></i>
              管理後台
            </a>
            <ul class="dropdown-menu" :class="{ show: adminDropdownOpen }">
              <li>
                <router-link to="/admin/dashboard" class="dropdown-item" @click="closeAdminDropdown">
                  <i class="bi bi-speedometer2 me-2"></i>儀表板
                </router-link>
              </li>
            </ul>
          </li>
        </ul>
        
        <!-- 右側用戶選單 -->
        <ul class="navbar-nav ms-auto">
          <li v-if="isLoggedIn" class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" 
               href="#" 
               role="button" 
               @click.prevent="toggleUserDropdown"
               :aria-expanded="userDropdownOpen">
              <i class="bi bi-person-circle me-1"></i>
              {{ userStore.userName || '用戶' }}
              <span v-if="userStore.isSuperAdmin" class="badge badge-admin ms-1">超管</span>
              <span v-else-if="userStore.roleName" class="badge badge-role ms-1">{{ userStore.roleName }}</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-end" :class="{ show: userDropdownOpen }">
              <li>
                <router-link to="/profile" class="dropdown-item" @click="closeUserDropdown">
                  <i class="bi bi-person me-2"></i>個人資料
                </router-link>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li>
                <a class="dropdown-item text-danger" href="#" @click.prevent="handleLogout">
                  <i class="bi bi-box-arrow-right me-2"></i>登出
                </a>
              </li>
            </ul>
          </li>
          
          <li v-else class="nav-item">
            <router-link to="/login" class="nav-link">登入</router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/store/userStore';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const isLoggedIn = computed(() => userStore.isLoggedIn);

// 判斷是否在後台路徑
const isAdminRoute = computed(() => {
  return route.path.startsWith('/admin');
});

// 根據路徑決定 navbar 樣式
const navbarClass = computed(() => {
  return isAdminRoute.value ? 'navbar-dark-theme' : 'navbar-sky-blue';
});

// Dropdown 狀態
const adminDropdownOpen = ref(false);
const userDropdownOpen = ref(false);

// 切換管理後台 dropdown
const toggleAdminDropdown = () => {
  adminDropdownOpen.value = !adminDropdownOpen.value;
  if (adminDropdownOpen.value) {
    userDropdownOpen.value = false;
  }
};

// 關閉管理後台 dropdown
const closeAdminDropdown = () => {
  adminDropdownOpen.value = false;
};

// 切換用戶 dropdown
const toggleUserDropdown = () => {
  userDropdownOpen.value = !userDropdownOpen.value;
  if (userDropdownOpen.value) {
    adminDropdownOpen.value = false;
  }
};

// 關閉用戶 dropdown
const closeUserDropdown = () => {
  userDropdownOpen.value = false;
};

// 點擊外部關閉 dropdown
const handleClickOutside = (event) => {
  const dropdowns = document.querySelectorAll('.dropdown');
  let clickedInside = false;
  
  dropdowns.forEach(dropdown => {
    if (dropdown.contains(event.target)) {
      clickedInside = true;
    }
  });
  
  if (!clickedInside) {
    adminDropdownOpen.value = false;
    userDropdownOpen.value = false;
  }
};

// 登出
const handleLogout = () => {
  if (confirm('確定要登出嗎？')) {
    userStore.logout();
    router.push('/login');
  }
};

// 監聽點擊外部事件
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
/* ============================================
   前台 - 天空藍導航欄
   ============================================ */
.navbar-sky-blue {
  background: linear-gradient(to right, #FFFFFF 0%, #F0F9FF 100%) !important;
  border-bottom: 2px solid #E0F6FF;
  backdrop-filter: blur(10px);
}

.navbar-sky-blue .navbar-brand {
  color: #2C5F7F !important;
}

.navbar-sky-blue .navbar-brand i {
  color: #4A90E2;
}

.navbar-sky-blue .navbar-brand:hover {
  color: #4A90E2 !important;
}

.navbar-sky-blue .nav-link {
  color: #2C5F7F !important;
}

.navbar-sky-blue .nav-link:hover {
  color: #4A90E2 !important;
  background-color: rgba(135, 206, 235, 0.1);
}

.navbar-sky-blue .navbar-toggler {
  border-color: #87CEEB;
}

.navbar-sky-blue .navbar-toggler-icon {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='%234A90E2' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
}

.navbar-sky-blue .dropdown-menu {
  background-color: #FFFFFF;
  box-shadow: 0 10px 25px rgba(135, 206, 235, 0.3);
}

.navbar-sky-blue .dropdown-item {
  color: #2C5F7F;
}

.navbar-sky-blue .dropdown-item:hover {
  background-color: rgba(74, 144, 226, 0.1);
  color: #4A90E2;
}

.navbar-sky-blue .dropdown-divider {
  border-color: #E0F6FF;
}

/* ============================================
   後台 - 深色導航欄
   ============================================ */
.navbar-dark-theme {
  background: linear-gradient(135deg, #1a1f26 0%, #0f1419 100%) !important;
  border-bottom: 1px solid #2f3640;
  backdrop-filter: blur(10px);
}

.navbar-dark-theme .navbar-brand {
  color: #e1e8ed !important;
}

.navbar-dark-theme .navbar-brand i {
  color: #339eea;
}

.navbar-dark-theme .navbar-brand:hover {
  color: #339eea !important;
}

.navbar-dark-theme .nav-link {
  color: #e1e8ed !important;
}

.navbar-dark-theme .nav-link:hover {
  color: #339eea !important;
  background-color: rgba(51, 158, 234, 0.15);
}

.navbar-dark-theme .navbar-toggler {
  border-color: #2f3640;
}

.navbar-dark-theme .navbar-toggler-icon {
  filter: invert(1);
}

.navbar-dark-theme .dropdown-menu {
  background-color: #1a1f26;
  border-color: #2f3640;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
}

.navbar-dark-theme .dropdown-item {
  color: #e1e8ed;
}

.navbar-dark-theme .dropdown-item:hover {
  background-color: #2a3139;
  color: #339eea;
}

.navbar-dark-theme .dropdown-divider {
  border-color: #2f3640;
}

/* ============================================
   通用樣式
   ============================================ */
.navbar {
  transition: all 0.3s ease;
}

.navbar-brand {
  font-weight: 700;
  font-size: 1.25rem;
  transition: all 0.3s ease;
}

.navbar-brand:hover {
  transform: translateY(-2px);
}

.nav-link {
  font-weight: 500;
  transition: all 0.3s ease;
  padding: 0.5rem 1rem;
  border-radius: 8px;
}

/* 徽章樣式 */
.badge-admin {
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
}

.badge-role {
  background: linear-gradient(135deg, #4A90E2 0%, #87CEEB 100%);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
}

/* Dropdown 樣式 */
.dropdown-menu {
  display: none;
  border: none;
  border-radius: 12px;
  margin-top: 0.5rem;
}

.dropdown-menu.show {
  display: block;
  animation: dropdownFade 0.3s ease;
}

@keyframes dropdownFade {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-item {
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
  border-radius: 8px;
  margin: 0.25rem 0.5rem;
}

.dropdown-item:hover {
  transform: translateX(5px);
}

.dropdown-item i {
  width: 20px;
  text-align: center;
}

/* 響應式設計 */
@media (max-width: 991px) {
  .navbar-collapse {
    padding: 1rem;
    margin-top: 1rem;
    border-radius: 12px;
  }
  
  .navbar-sky-blue .navbar-collapse {
    background-color: #FFFFFF;
    box-shadow: 0 5px 15px rgba(135, 206, 235, 0.2);
  }
  
  .navbar-dark-theme .navbar-collapse {
    background-color: #1a1f26;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }
  
  .navbar-nav {
    gap: 0.5rem;
  }
  
  .dropdown-menu {
    border: none;
    box-shadow: none;
    margin-left: 1rem;
  }
  
  .navbar-sky-blue .dropdown-menu {
    background-color: rgba(135, 206, 235, 0.05);
  }
  
  .navbar-dark-theme .dropdown-menu {
    background-color: rgba(51, 158, 234, 0.05);
  }
}
</style>