import request from '@/utils/request';

export const userApi = {
  // 註冊
  register(data) {
    return request.post('/auth/register', data);
  },
  
  // 登入
  login(data) {
    return request.post('/auth/login', data);
  },
  
  // 登出
  logout() {
    return request.post('/auth/logout');
  },
  
  // 忘記密碼
  forgotPassword(email) {
    return request.post('/auth/forgot-password', { email });
  },
  
  // 重設密碼
  resetPassword(data) {
    return request.post('/auth/reset-password', data);
  },
  // 修改密碼
changePassword(data) {
  return request.post('/users/change-password', data);
},
  
  // 刷新 Token
  refreshToken(refreshToken) {
    return request.post('/auth/refresh', { refreshToken });
  },
  
  // 獲取個人資料
  getProfile() {
    return request.get('/users/profile');
  },
  
  // 更新個人資料
  updateProfile(data) {
    return request.put('/users/profile', data);
  },
  
  // 上傳頭像
  uploadPhoto(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return request.post('/users/upload-photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      console.log('📊 上傳進度:', percentCompleted + '%');
    }
    });
  },
  
  // 啟用 2FA
  enable2FA() {
    return request.post('/users/2fa/enable');
  },
  
  // 驗證 2FA
  verify2FA(code) {
    return request.post('/users/2fa/verify', { code });
  },
  
  // 關閉 2FA
  disable2FA(code) {
    return request.post('/users/2fa/disable', { code });
  },
  
  // 獲取登入歷史
  getLoginHistory() {
    return request.get('/users/login-history');
  }
};