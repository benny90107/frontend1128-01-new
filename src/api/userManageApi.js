import request from '@/utils/request';

export const userManageApi = {
  getAllUsers(params) {
    return request.get('/admin/users', { params });
  },
  
  getUserById(userId) {
    return request.get(`/admin/users/${userId}`);
  },
  
  getUserDetails(userId) {
    return request.get(`/admin/users/${userId}/details`);
  },
  
  searchUsers(keyword, params) {
    return request.get('/admin/users/search', { params: { keyword, ...params } });
  },
  
  deleteUser(userId) {
    return request.delete(`/admin/users/${userId}`);
  },
  
  batchDeleteUsers(userIds) {
    return request.delete('/admin/users/batch', { data: userIds });
  },
  
  assignRoles(data) {
    return request.post('/admin/users/assign-roles', data);
  },
  
  removeRole(userId, roleId) {
    return request.delete(`/admin/users/${userId}/roles/${roleId}`);
  },
  
  resetPassword(userId, newPassword) {
    return request.post(`/admin/users/${userId}/reset-password`, null, {
      params: { newPassword }
    });
  },
  
  getStatistics() {
    return request.get('/admin/users/statistics');
  },
  
  getUsersByRole(roleId, params) {
    return request.get(`/admin/users/by-role/${roleId}`, { params });
  },
   // ✅✅✅ 新增：鎖定用戶
  lockUser(userId) {
    return request.post(`/admin/users/${userId}/lock`);
  },
  
  // ✅✅✅ 新增：解鎖用戶
  unlockUser(userId) {
    return request.post(`/admin/users/${userId}/unlock`);
  },
  
  // ✅✅✅ 新增：停用用戶
  disableUser(userId) {
    return request.post(`/admin/users/${userId}/disable`);
  },
  
  // ✅✅✅ 新增：啟用用戶
  enableUser(userId) {
    return request.post(`/admin/users/${userId}/enable`);
  }
};