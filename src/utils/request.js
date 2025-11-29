import axios from 'axios';

// 創建 axios 實例
const request = axios.create({
  baseURL: 'http://localhost:8080/api', // 後端 API 基礎路徑
  timeout: 10000, // 請求超時時間
  headers: {
    'Content-Type': 'application/json'
  }
});

// 請求攔截器 - 自動添加 Token
request.interceptors.request.use(
  (config) => {
    // 從 localStorage 獲取 token
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log('發送請求:', config.url, config.data);
    return config;
  },
  (error) => {
    console.error('請求錯誤:', error);
    return Promise.reject(error);
  }
);

// 響應攔截器 - 統一處理錯誤
request.interceptors.response.use(
  (response) => {
    console.log('收到響應:', response.data);
    return response.data; // 直接返回 data
  },
  (error) => {
    console.error('響應錯誤:', error);
    
    // 401 未授權 - Token 過期或無效
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    // 403 禁止訪問
    if (error.response?.status === 403) {
      alert('您沒有權限訪問此資源');
    }
    
    // 500 伺服器錯誤
    if (error.response?.status === 500) {
      alert('伺服器錯誤,請稍後再試');
    }
    
    return Promise.reject(error);
  }
);

export default request;