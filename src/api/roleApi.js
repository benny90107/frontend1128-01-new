import request from '@/utils/request';

export const roleApi = {
  getAllRoles() {
    return request.get('/roles');
  },
  
  getRoleById(roleId) {
    return request.get(`/roles/${roleId}`);
  },
  
  createRole(data) {
    return request.post('/roles', data);
  },
  
  updateRole(roleId, data) {
    return request.put(`/roles/${roleId}`, data);
  },
  
  deleteRole(roleId) {
    return request.delete(`/roles/${roleId}`);
  },
  
  addPermissions(roleId, permissionIds) {
    return request.post(`/roles/${roleId}/permissions`, permissionIds);
  },
  
  removePermissions(roleId, permissionIds) {
    return request.delete(`/roles/${roleId}/permissions`, { data: permissionIds });
  },
  
  assignRoles(data) {
    return request.post('/roles/assign', data);
  },
  
  getUserRoles(userId) {
    return request.get(`/roles/user/${userId}`);
  },
  
  getUserPermissions(userId) {
    return request.get(`/roles/user/${userId}/permissions`);
  }
};