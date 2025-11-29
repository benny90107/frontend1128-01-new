<template>
  <aside 
    :class="['sidebar', { collapsed: isCollapsed }]"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    
    <div class="sidebar-content">
      <div class="logo">
        <span class="logo-icon">🌍</span>
        <h2 v-show="!isCollapsed">去哪</h2>
      </div>
      
      <nav>
      <router-link to="/" class="nav-item " @click="handleNavClick('發現','/')">
        <span>🔍</span>
        <span v-show="!isCollapsed">發現</span>
      </router-link>
        <a href="#" class="nav-item">
          <span>💡</span>
          <span v-show="!isCollapsed">行程靈感</span>
        </a>
      </nav>
      
      <div class="sidebar-bottom-actions">
        <a href="#" class="nav-item">
          <span>🔔</span>
          <span v-show="!isCollapsed">通知 (1)</span>
        </a>
        <a href="#" class="nav-item user-profile">
          <span>👤</span>
          <router-link to="/login" class="nav-item ">會員登入</router-link>
        </a>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const isCollapsed = ref(false);

const handleMouseEnter = () => {
  isCollapsed.value = false;
};

const handleMouseLeave = () => {
  isCollapsed.value = true;
};

const handleNavClick = (name, path) => {
  console.log(`Navigating to ${name} at ${path}`);
};

router.afterEach((to) => {
  console.log(`Route changed to: ${to.fullPath}`);
});
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  width: 260px;
  height: 100vh;
  background: white;
  box-shadow: 2px 0 8px rgba(0,0,0,0.1);
  transition: width 0.3s;
  z-index: 100;
}

.sidebar.collapsed { width: 80px; }

.toggle-btn {
  position: absolute;
  right: -12px;
  top: 20px;
  width: 24px;
  height: 24px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar-content {
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-bottom-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.user-profile {
  font-weight: 600;
}

.logo {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 3rem;
}

.logo-icon { font-size: 2rem; }

.logo h2 {
  font-size: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  border-radius: 12px;
  text-decoration: none;
  color: #666;
  transition: all 0.3s;
}

.nav-item:hover { background: #f5f5f5; }

.nav-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}
</style>