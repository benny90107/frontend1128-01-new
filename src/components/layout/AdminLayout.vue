<template>
  <div class="admin-layout">
    <!-- 後台側邊欄 -->
    <AdminSidebar :collapsed="sidebarCollapsed" @toggle="toggleSidebar" />
    <AdminTopbar :collapsed="sidebarCollapsed" />

    <!-- 主內容區 -->
    <main class="admin-main" :class="{ 'sidebar-collapsed': sidebarCollapsed  }">
        <router-view :collapsed="sidebarCollapsed"></router-view>
      
    </main>
  </div>
</template>

<script setup>
import { ref,watch,onMounted } from 'vue';
import AdminSidebar from '../admin/AdminSidebar.vue';
import AdminTopbar from '../admin/AdminTopbar.vue';

const sidebarCollapsed = ref(false);

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

// 更新 topbar 位置
const updateTopbarPosition = () => {
  const topbar = document.querySelector('.admin-topbar');
  if (topbar) {
    topbar.style.left = sidebarCollapsed.value ? '80px' : '250px';
  }
};

// 監聽 sidebar 狀態變化
watch(sidebarCollapsed, () => {
  updateTopbarPosition();
});

// 初始化時也要設定一次
onMounted(() => {
  updateTopbarPosition();
});
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #0f0f0f;
  display: flex;
}

.admin-main {
  margin-left: 250px;
  margin-top: 60px; /* 🔥 給 topbar 留空間 */
  padding: 32px;
  transition: margin-left 0.3s;
  min-height: calc(100vh - 60px);
}

.admin-main.sidebar-collapsed {
  margin-left: 80px;
}

@media (max-width: 768px) {
  .admin-main {
    margin-left: 0;
    padding: 20px;
  }
}

</style>