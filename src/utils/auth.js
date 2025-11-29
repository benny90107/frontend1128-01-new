const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_info';

export const authUtils = {
  // 保存 Token
  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  
  // 獲取 Token
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  
  // 刪除 Token
  removeToken() {
    localStorage.removeItem(TOKEN_KEY);
  },
  
  // 保存 Refresh Token
  setRefreshToken(token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },
  
  // 獲取 Refresh Token
  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  
  // 保存用戶信息
  setUserInfo(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  
  // 獲取用戶信息
  getUserInfo() {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },
  
  // 清除所有認證信息
  clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  
  // 檢查是否已登入
  isAuthenticated() {
    return !!this.getToken();
  }
};