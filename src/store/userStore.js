// /src/store/userStore.js
//這個 userStore.js 是一個基於 Pinia 的狀態管理倉庫，主要負責 前端的使用者身分驗證（Authentication）與權限管理（Authorization）。

//簡單來說，它是整個應用程式的「使用者中心」，負責管理「我是誰」、「我登入了沒」以及「我有權限做什麼」。

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { userApi } from '@/api/userApi';
import { roleApi } from '@/api/roleApi'; // ✅ 新增：導入 roleApi
import { authUtils } from '@/utils/auth';

export const useUserStore = defineStore('user', () => {
  // ============================================
  // 狀態
  // ============================================
  const user = ref(null);
  const token = ref(authUtils.getToken());
  const loading = ref(false);
  const error = ref(null);
  
  // ✅ 新增：權限相關狀態
  const roles = ref([]);
  const permissions = ref([]);
  
  // ============================================
  // 計算屬性
  // ============================================
  const isLoggedIn = computed(() => !!token.value);
  const userName = computed(() => user.value?.userName || '');
  
  // ✅ 修正：從 user 對象中獲取角色名稱
  const roleName = computed(() => {
    if (!user.value?.role) return '';
    // 如果後端返回的是對象
    if (typeof user.value.role === 'object') {
      return user.value.role.name || user.value.role.roleName || '';
    }
    // 如果後端返回的是字符串
    return user.value.role;
  });
  
  // ✅ 新增：判斷是否為超級管理員
  const isSuperAdmin = computed(() => {
    // 方法1: 根據角色名稱判斷
    const role = roleName.value?.toUpperCase();
    if (role === 'SUPER_ADMIN' || role === 'SUPERADMIN') return true;
    
    // 方法2: 根據用戶對象的屬性判斷
    if (user.value?.isSuperAdmin === true) return true;
    
    // 方法3: 根據角色ID判斷（如果後端有定義）
    if (user.value?.roleId === 1) return true;
    
    return false;
  });
  // ✅✅✅ 在這裡加入 isAdmin（第 58 行開始）
const isAdmin = computed(() => {
  // 超級管理員也算管理員
  if (isSuperAdmin.value) return true;
  
  // 判斷是否為 ADMIN 角色
  const role = roleName.value?.toUpperCase();
  return role === 'ADMIN';
});
  
  // ✅ 修正：權限檢查函數
  const hasPermission = (permissionCode) => {
    // 超級管理員擁有所有權限
    if (isSuperAdmin.value) return true;
    
    // 檢查權限數組
    return permissions.value.some(p => {
      // 支持多種格式
      if (typeof p === 'string') return p === permissionCode;
      if (typeof p === 'object') return p.code === permissionCode || p.permissionCode === permissionCode;
      return false;
    });
  };

  // ============================================
  // 輔助函式
  // ============================================

  function logout() {
    user.value = null;
    token.value = null;
    roles.value = [];
    permissions.value = [];
    authUtils.clearAuth();
  }
  
  /**
   * 獲取用戶基本資料
   */
  async function fetchProfile() {
    try {
      const response = await userApi.getProfile();
      user.value = response.data;
      authUtils.setUserInfo(response.data);
      
      // ✅ 關鍵：獲取用戶資料後立即獲取權限
      if (response.data.userId) {
        await fetchUserPermissions(response.data.userId);
      }
    } catch (err) {
      console.error('獲取用戶資料失敗:', err);
      throw err;
    }
  }
  
  /**
   * ✅ 修正：獲取用戶權限
   */
  async function fetchUserPermissions(userId) {
    try {
      // 方法1: 如果後端有專門的權限 API
      const permissionsResponse = await roleApi.getUserPermissions(userId);
      if (permissionsResponse.success) {
        permissions.value = permissionsResponse.data.permissions || [];
        roles.value = permissionsResponse.data.roles || [];
      }
    } catch (error) {
      console.error('獲取用戶權限失敗:', error);
      
      // 方法2: 如果 getProfile 已經包含權限資訊
      if (user.value?.permissions) {
        permissions.value = user.value.permissions;
      }
      if (user.value?.roles) {
        roles.value = user.value.roles;
      }
    }
  }

  // ============================================
  // 公開方法
  // ============================================

  /**
   * 統一的 Token 設置入口
   */
  async function setToken(newToken) {
    loading.value = true;
    error.value = null;
    
    try {
      // 1. 保存 Token
      token.value = newToken;
      authUtils.setToken(newToken);
      
      // 2. 獲取用戶資料和權限
      await fetchProfile();

    } catch (err) {
      error.value = err.response?.data?.message || '登入狀態初始化失敗';
      logout();
      throw err;
    } finally {
      loading.value = false;
    }
  }
  
  /**
   * 本地帳號密碼登入
   */
  async function login(credentials) {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await userApi.login(credentials);
      
      // 統一調用 setToken 處理登入流程
      await setToken(response.data.token);
      
      if (response.data.refreshToken) {
        authUtils.setRefreshToken(response.data.refreshToken);
      }
      
      return response;
    } catch (err) {
      error.value = err.response?.data?.message || '登入失敗';
      throw err;
    } finally {
      loading.value = false;
    }
  }
  
  /**
   * 註冊
   */
  async function register(data) {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await userApi.register(data);
      return response;
    } catch (err) {
      error.value = err.response?.data?.message || '註冊失敗';
      throw err;
    } finally {
      loading.value = false;
    }
  }
  
  /**
   * 更新個人資料
   */
  async function updateProfile(data) {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await userApi.updateProfile(data);
      user.value = response.data;
      authUtils.setUserInfo(response.data);
      
      // ✅ 更新後重新獲取權限
      if (response.data.userId) {
        await fetchUserPermissions(response.data.userId);
      }
      
      return response;
    } catch (err) {
      error.value = err.response?.data?.message || '更新失敗';
      throw err;
    } finally {
      loading.value = false;
    }
  }
  
  // ============================================
  // 暴露給組件
  // ============================================
  
  return {
    // 狀態
    user,
    token,
    loading,
    error,
    roles,
    permissions,
    
    // 計算屬性
    isLoggedIn,
    userName,
    roleName,
    isSuperAdmin,
    isAdmin, 
    
    // 方法
    hasPermission,
    login,
    register,
    fetchProfile,
    fetchUserPermissions,
    updateProfile,
    logout,
    setToken
  };
});