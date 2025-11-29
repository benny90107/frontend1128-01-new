// utils/axios.js
import axios from 'axios';

// 創建 axios 實例
const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ✅ 請求攔截器：自動加入 JWT Token
apiClient.interceptors.request.use(
  (config) => {
    console.log('========================================');
    console.log('📤 Axios 發送請求:');
    console.log('   Method:', config.method?.toUpperCase());
    console.log('   URL:', config.url);
    console.log('   BaseURL:', config.baseURL);
    console.log('   Full URL:', config.baseURL + config.url);
    
    // 從 localStorage 取得 JWT Token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('   🔑 已加入 JWT Token');
    } else {
      console.log('   ℹ️ 未找到 Token，以訪客身份請求');
    }
    
    console.log('   Headers:', config.headers);
    console.log('   Data (原始):', config.data);
    console.log('   Data 類型:', typeof config.data);
    
    if (typeof config.data === 'string') {
      try {
        const parsed = JSON.parse(config.data);
        console.log('   Data (解析後):', parsed);
      } catch (e) {
        console.error('   ⚠️ Data 無法解析為 JSON:', config.data);
      }
    }
    console.log('========================================');
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ✅ 響應攔截器
apiClient.interceptors.response.use(
  (response) => {
    console.log('📥 API Response:', response.config.url);
    console.log('   Status:', response.status);
    console.log('   Data:', response.data);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const errorMessage = error.message;
    const requestUrl = error.config?.url;

    console.error('❌ Response Error:', status, errorMessage);
    console.error('   請求的 URL:', requestUrl);
    
    if (status === 401) {
      console.warn('⚠️ 偵測到 401 Unauthorized - 需要登入才能訪問此功能');
      
      if (localStorage.getItem('token')) {
        console.warn('   清除過期的 Token');
        localStorage.removeItem('token');
      }
      
      window.dispatchEvent(new CustomEvent('auth:unauthorized', {
        detail: { message: '此功能需要登入' }
      }));
      
      return Promise.reject({
        ...error,
        isAuthError: true,
        needLogin: true
      });
    }

    if (status === 403) {
      console.error('🚫 403 Forbidden - 沒有權限訪問此資源');
    } else if (status === 404) {
      console.error('🔍 404 Not Found - 找不到資源');
    } else if (status >= 500) {
      console.error('💥 伺服器錯誤:', status);
    }

    return Promise.reject(error);
  }
);

// ===============================================
// ✅ 輔助函數
// ===============================================

/**
 * 手動觸發登入
 */
export function initiateLogin() {
  console.log('🔐 手動觸發 Google OAuth 登入');
  const oauthStartUrl = 'http://localhost:8080/oauth2/authorization/google';
  window.location.href = oauthStartUrl;
}

/**
 * 檢查是否已登入
 */
export function isAuthenticated() {
  const token = localStorage.getItem('token');
  return !!token;
}

/**
 * 登出
 */
export function logout() {
  console.log('👋 登出');
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
  localStorage.removeItem('email');
  // 可以選擇重新載入頁面或導向首頁
  // window.location.href = '/';
}

// ✅ 預設匯出 apiClient
export default apiClient;