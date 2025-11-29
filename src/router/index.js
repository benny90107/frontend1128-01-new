import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/frontend/Home.vue';
// 💡 注意：如果您在 children 內使用動態引入，這裡的靜態引入可以移除，但暫時保留以防萬一。
// import PlaceManager from '../views/admin/PlaceManager.vue';
// import DataImport from '../views/admin/DataImport.vue'; 
import { authUtils } from '@/utils/auth';
import { useUserStore } from '@/store/userStore';

const routes = [
  // 🌐 前台路由
  {
    path: '/',
    name: 'Home',
    component: Home
  },
   {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresAuth: false, title: '登入' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresAuth: false, title: '註冊' }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/ForgotPasswordView.vue'),
    meta: { requiresAuth: false, title: '忘記密碼' }
  },
  {
    path: '/oauth-callback',
    name: 'OAuthCallback',
    component: () => import('@/views/OAuthCallback.vue'), 
    meta: { requiresAuth: false, title: '第三方登入處理' }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/ResetPassword.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true, title: '個人資料' }
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('@/views/HistoryView.vue'),
    meta: { requiresAuth: true, title: '登入歷史' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { requiresAuth: true, title: '設定' }
  },

  // 🔐 後台路由 (AdminLayout 區塊)
  {
    path: '/admin',
    // 父路由負責載入 AdminLayout
    component: () => import('@/components/layout/AdminLayout.vue'), 
    meta: { requiresAuth: true }, // 進入後台任何頁面都需要登入
    redirect: '/admin/dashboard', // 訪問 /admin 時，自動導向儀表板
    
    // 所有的後台子頁面都放在 children 陣列中
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
        meta: { 
          requiresAuth: true,
          permission: 'USER_VIEW', // 儀表板也需要權限
          title: '儀表板'
        }
      },
      {
        path: 'users',
        name: 'UserManage',
        component: () => import('@/views/admin/UserManageView.vue'),
        meta: { 
          requiresAuth: true,
          permission: 'USER_VIEW',
          title: '用戶管理'
        }
      },
      {
        path: 'roles',
        name: 'RoleManage',
        component: () => import('@/views/admin/RoleManageView.vue'),
        meta: { 
          requiresAuth: true,
          permission: 'ROLE_VIEW',
          title: '角色管理'
        }
      },
      {
        path: 'permissions',
        name: 'PermissionView',
        component: () => import('@/views/admin/PermissionView.vue'),
        meta: { 
          requiresAuth: true,
          permission: 'ROLE_VIEW',
          title: '權限列表'
        }
      },
      // ✅ 修正 1：將 DataImport 移入 children 陣列
      {
        path: 'import', 
        name: 'DataImport',
        // 檔案名稱是 DataImport.vue，路徑正確
        component: () => import('@/views/admin/DataImport.vue'),
        meta: { 
            requiresAuth: true, 
            permission: 'DATA_IMPORT', // 假設匯入資料需要專門權限
            title: '資料匯入' 
        }
      },
      // ✅ 修正 2：將 PlaceManager 移入 children 陣列，並修正錯誤的檔名
      {
        path: 'places', 
        name: 'PlaceManager',
        // 💥 修正檔名：從 PlaceManage.vue 改為 PlaceManager.vue
        component: () => import('@/views/admin/PlaceManager.vue'),
        meta: { 
            requiresAuth: true, 
            permission: 'PLACE_VIEW', // 假設景點管理需要專門權限
            title: '景點管理' 
        }
      }
    ]
  },
  
  // ❌ 移除錯誤的頂層路由和多餘逗號
  /*
  ,
  { path: 'import', ... },
  { path: 'places', ... },
  */

  // 404 頁面（必須放在 routes 陣列的最後面）
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '404' }
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守衛 (保持不變，只移除註解)
router.beforeEach(async (to, from, next) => {
  const isAuthenticated = authUtils.isAuthenticated();
  const userStore = useUserStore();
  
  // 深色主題控制：進入 /admin 路徑時啟用深色主題
  if (to.path.startsWith('/admin')) {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
  
  // 設置頁面標題
  document.title = to.meta.title || '會員管理系統';
  
  // 需要登入的頁面
  if (to.meta.requiresAuth) {
    if (!isAuthenticated) {
      // 未登入,重定向到登入頁
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      });
    } else {
      // 已登入，但如果 store 中沒有用戶資料（例如刷新頁面後），重新獲取
      if (!userStore.user) {
        try {
          await userStore.fetchProfile();
        } catch (error) {
          console.error('獲取用戶資料失敗:', error);
          // 如果獲取失敗，可能 token 過期，導向登入頁
          authUtils.clearAuth();
          next({
            path: '/login',
            query: { redirect: to.fullPath }
          });
          return;
        }
      }
      
      // 檢查頁面權限
      if (to.meta.permission) {
        // userStore.isSuperAdmin 可能是 false，因為您 userStore 的角色邏輯可能有問題 (參考前幾輪的分析)
        const hasPermission = userStore.hasPermission(to.meta.permission) || userStore.isSuperAdmin;
        
        if (!hasPermission) {
          alert('您沒有訪問此頁面的權限');
          next('/profile');
          return;
        }
      }
      
      next();
    }
  } 
  // 登入/註冊頁面
  else if (to.path === '/login' || to.path === '/register') {
    if (isAuthenticated) {
      // 已登入,重定向到個人資料頁
      next('/profile');
    } else {
      next();
    }
  } 
  // 其他頁面
  else {
    next();
  }
});

// 全局後置鉤子 - 滾動到頂部
router.afterEach(() => {
  window.scrollTo(0, 0);
});

export default router;