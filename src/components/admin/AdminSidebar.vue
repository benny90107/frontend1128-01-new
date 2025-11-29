<template>
  <aside class="admin-sidebar" :class="{ collapsed }">
    <div class="logo">
      <h1 v-if="!collapsed">🎯 後台管理</h1>
      <h1 v-else>🎯</h1>
    </div>

    <!-- 🔥 收合按鈕 -->
    <button class="toggle-btn" @click="$emit('toggle')" :title="collapsed ? '展開' : '收合'">
      <span v-if="!collapsed">◀</span>
      <span v-else>▶</span>
    </button>

    <nav class="nav-menu">
      <!-- 🔥 用戶管理 -->
      <div class="nav-group">
        <div 
          class="nav-item parent" 
          :class="{ active: isGroupActive('users'), expanded: expandedGroups.includes('users') }"
          @click="toggleGroup('users')"
        >
          <span class="icon">👥</span>
          <span v-if="!collapsed" class="label">用戶管理</span>
          <span v-if="!collapsed" class="arrow" :class="{ rotated: expandedGroups.includes('users') }">
            ▼
          </span>
        </div>
        
<transition name="slide">
    <div v-if="expandedGroups.includes('users') && !collapsed" class="sub-menu">
      <router-link to="/admin/users" class="nav-item child">
        <span class="icon">📋</span>
        <span class="label">用戶列表</span>
      </router-link>
      <router-link to="/admin/dashboard" class="nav-item child">
        <span class="icon">📊</span>
        <span class="label">用戶儀表板</span>
      </router-link>
    </div>
  </transition>
</div>

      <!-- 🔥 景點管理 -->
      <div class="nav-group">
        <div 
          class="nav-item parent" 
          :class="{ active: isGroupActive('places'), expanded: expandedGroups.includes('places') }"
          @click="toggleGroup('places')"
        >
          <span class="icon">📍</span>
          <span v-if="!collapsed" class="label">景點管理</span>
          <span v-if="!collapsed" class="arrow" :class="{ rotated: expandedGroups.includes('places') }">
            ▼
          </span>
        </div>
        
        <transition name="slide">
          <div v-if="expandedGroups.includes('places') && !collapsed" class="sub-menu">
            <router-link to="/admin/places" class="nav-item child">
              <span class="icon">📋</span>
              <span class="label">景點列表</span>
            </router-link>
            <router-link to="/admin/import" class="nav-item child">
              <span class="icon">⬇️</span>
              <span class="label">資料匯入</span>
            </router-link>
          </div>
        </transition>
      </div>

      <!-- 🔥 行程管理 -->
      <div class="nav-group">
        <div 
          class="nav-item parent" 
          :class="{ active: isGroupActive('itinerary'), expanded: expandedGroups.includes('itinerary') }"
          @click="toggleGroup('itinerary')"
        >
          <span class="icon">🗓️</span>
          <span v-if="!collapsed" class="label">行程管理</span>
          <span v-if="!collapsed" class="arrow" :class="{ rotated: expandedGroups.includes('itinerary') }">
            ▼
          </span>
        </div>
        
        <!-- <transition name="slide">
          <div v-if="expandedGroups.includes('itinerary') && !collapsed" class="sub-menu">
            <router-link to="/admin/itinerary" class="nav-item child">
              <span class="icon">📋</span>
              <span class="label">行程列表</span>
            </router-link>
            <router-link to="/admin/itinerary/create" class="nav-item child">
              <span class="icon">➕</span>
              <span class="label">新增行程</span>
            </router-link>
          </div>
        </transition> -->
      </div>

      <!-- 其他選項 -->
      <div class="divider"></div>

      <router-link to="/" class="nav-item">
        <span class="icon">🌐</span>
        <span v-if="!collapsed" class="label">返回前台</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
});

const route = useRoute();
const expandedGroups = ref(['places']); // 預設展開景點管理

// 切換群組展開/收合
const toggleGroup = (groupName) => {
  if (props.collapsed) return; // 側邊欄收合時不處理
  
  const index = expandedGroups.value.indexOf(groupName);
  if (index > -1) {
    expandedGroups.value.splice(index, 1);
  } else {
    expandedGroups.value.push(groupName);
  }
};

// 判斷群組是否應該顯示為 active
const isGroupActive = (groupName) => {
  const routeMap = {
    users: ['/admin/users', '/admin/users/dashboard'],
    places: ['/admin/places', '/admin/import'],
    itinerary: ['/admin/itinerary', '/admin/itinerary/create']
  };
  
  return routeMap[groupName]?.some(path => route.path.startsWith(path));
};

// 監聽路由變化，自動展開對應的群組
watch(() => route.path, (newPath) => {
  if (newPath.startsWith('/admin/users')) {
    if (!expandedGroups.value.includes('users')) {
      expandedGroups.value.push('users');
    }
  } else if (newPath.startsWith('/admin/places') || newPath.startsWith('/admin/import')) {
    if (!expandedGroups.value.includes('places')) {
      expandedGroups.value.push('places');
    }
  } else if (newPath.startsWith('/admin/itinerary')) {
    if (!expandedGroups.value.includes('itinerary')) {
      expandedGroups.value.push('itinerary');
    }
  }
});

// 側邊欄收合時，清空展開狀態
watch(() => props.collapsed, (isCollapsed) => {
  if (isCollapsed) {
    // 可以選擇清空或保留展開狀態
  }
});
</script>

<style scoped>
.admin-sidebar {
  position: fixed;
  left: 0;
  top: 0;
  width: 250px;
  height: 100vh;
  background: #1a1a1a;
  border-right: 1px solid #333;
  transition: width 0.3s;
  z-index: 100;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.admin-sidebar.collapsed {
  width: 80px;
}

.logo {
  padding: 24px;
  border-bottom: 1px solid #333;
  text-align: center;
}

.logo h1 {
  color: #fff;
  font-size: 1.5rem;
  margin: 0;
}

/* 🔥 收合按鈕 */
.toggle-btn {
  position: absolute;
  right: -15px;
  top: 70px;
  width: 30px;
  height: 30px;
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 50%;
  color: #999;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  transition: all 0.2s;
  z-index: 101;
}

.toggle-btn:hover {
  background: #667eea;
  border-color: #667eea;
  color: white;
}

.nav-menu {
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
}

/* 導航群組 */
.nav-group {
  margin-bottom: 4px;
}

/* 導航項目 */
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: #999;
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
  cursor: pointer;
  position: relative;
}

.nav-item:hover {
  background: #252525;
  color: #fff;
}

.nav-item.router-link-active {
  background: #252525;
  color: #667eea;
  border-left-color: #667eea;
}

/* 父項目 */
.nav-item.parent {
  font-weight: 600;
}

.nav-item.parent.active {
  color: #667eea;
}

.nav-item.parent.expanded {
  background: #252525;
}

/* 子項目 */
.nav-item.child {
  padding-left: 56px;
  font-size: 0.9rem;
  border-left: 3px solid transparent;
}

.nav-item.child:hover {
  background: #2a2a2a;
}

.nav-item.child.router-link-active {
  background: #2a2a2a;
  color: #667eea;
  border-left-color: #667eea;
}

/* 圖示和標籤 */
.icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.label {
  font-size: 0.95rem;
  font-weight: 500;
  flex: 1;
}

/* 箭頭 */
.arrow {
  font-size: 0.7rem;
  transition: transform 0.3s;
  color: #666;
}

.arrow.rotated {
  transform: rotate(-180deg);
}

/* 子選單 */
.sub-menu {
  overflow: hidden;
}

/* 展開/收合動畫 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  max-height: 0;
}

.slide-enter-to {
  opacity: 1;
  max-height: 500px;
}

.slide-leave-from {
  opacity: 1;
  max-height: 500px;
}

.slide-leave-to {
  opacity: 0;
  max-height: 0;
}

/* 分隔線 */
.divider {
  height: 1px;
  background: #333;
  margin: 16px 0;
}

/* 側邊欄收合狀態 */
.admin-sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

.admin-sidebar.collapsed .arrow {
  display: none;
}

/* 滾動條 */
.nav-menu::-webkit-scrollbar {
  width: 4px;
}

.nav-menu::-webkit-scrollbar-track {
  background: transparent;
}

.nav-menu::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 2px;
}
</style>