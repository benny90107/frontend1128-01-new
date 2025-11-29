<template>
  <div class="admin-topbar" :class="{'sidebar-collapsed': collapsed}">

    <div class="topbar-left">
      <h2 class="page-title">{{ pageTitle }}</h2>
    </div>

    <div class="topbar-right">
      
        <button class="icon-btn" title="通知">
          🔔
        </button>
        <button class="icon-btn" title="設定">
          ⚙️
        </button>
        <div class="user-menu">
          <span class="user-avatar">👤</span>
          <span class="user-name">管理員</span>
        </div>
      </div>
    </div>
 
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';


defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
});

const route = useRoute();


const pageTitle = computed(() => {
  const titles = {
    'PlaceManager': '景點列表',
    'DataImport': '景點匯入'
  };
  return titles[route.name] || '後台管理';
});
</script>

<style scoped>
.admin-topbar {
  height: 60px;
  background: #1a1a1a;
  border-bottom: 1px solid #2a2a2a;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;
  position: fixed;
  top: 0;
  left: 250px;
  right: 0;
  z-index: 90;
  transition: left 0.3s;
}

.topbar-left {
  display: flex;
  align-items: center;
}

.page-title {
  color: #e0e0e0;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-btn {
  width: 40px;
  height: 40px;
  background: transparent;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  color: #999;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: #252525;
  border-color: #667eea;
  color: #fff;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: #252525;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.user-menu:hover {
  border-color: #667eea;
}

.user-avatar {
  font-size: 1.5rem;
}

.user-name {
  color: #e0e0e0;
  font-size: 0.95rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .admin-topbar {
    left: 0;
    padding: 0 20px;
  }
  
  .page-title {
    font-size: 1.2rem;
  }
  
  .user-name {
    display: none;
  }
}
</style>