import request from '@/utils/request';

export const permissionApi = {
  getAllPermissions() {
    return request.get('/permissions');
  },
  
  getPermissionById(permissionId) {
    return request.get(`/permissions/${permissionId}`);
  }
};