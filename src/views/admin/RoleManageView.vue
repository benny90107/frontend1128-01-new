<template>
  <div class="role-manage py-4 mt-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1>
        <i class="bi bi-shield-lock me-2"></i>
        角色管理
      </h1>
      <button 
        v-if="userStore.hasPermission('ROLE_CREATE') || userStore.isSuperAdmin"
        @click="showCreateModal" 
        class="btn btn-primary"
      >
        <i class="bi bi-plus-circle me-2"></i>
        新增角色
      </button>
    </div>
    
    <!-- 角色列表 -->
    <div class="row g-4">
      <div v-if="loading" class="col-12 text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">載入中...</span>
        </div>
      </div>
      
      <div v-else-if="roles.length === 0" class="col-12 text-center py-5 text-muted">
        <i class="bi bi-inbox fs-1"></i>
        <p class="mt-3">沒有找到角色</p>
      </div>
      
      <div v-else v-for="role in roles" :key="role.roleId" class="col-md-6 col-lg-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-header" :class="getRoleHeaderClass(role.roleName)">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0 text-white">
                <i :class="getRoleIcon(role.roleName)" class="me-2"></i>
                {{ role.roleName }}
              </h5>
              <span class="badge bg-light text-dark">
                {{ role.permissions?.length || 0 }} 個權限
              </span>
            </div>
          </div>
          <div class="card-body">
            <p class="text-muted mb-3">{{ role.description }}</p>
            
            <div class="mb-3">
              <h6 class="text-muted small mb-2">權限列表：</h6>
              <div class="permissions-list" style="max-height: 200px; overflow-y: auto;">
                <span 
                  v-for="permission in role.permissions" 
                  :key="permission.permissionId"
                  class="badge bg-secondary me-1 mb-1"
                  :title="permission.description"
                >
                  {{ permission.permissionCode }}
                </span>
                <span v-if="!role.permissions || role.permissions.length === 0" class="text-muted small">
                  無權限
                </span>
              </div>
            </div>
            
            <div class="text-muted small mb-3">
              <i class="bi bi-clock me-1"></i>
              創建時間: {{ formatDate(role.createdAt) }}
            </div>
            
            <div class="d-flex gap-2">
              <button 
                v-if="userStore.hasPermission('ROLE_EDIT') || userStore.isSuperAdmin"
                @click="showEditModal(role)" 
                class="btn btn-sm btn-outline-primary flex-fill"
              >
                <i class="bi bi-pencil me-1"></i>編輯
              </button>
              <button 
                v-if="userStore.hasPermission('ROLE_PERMISSION_MANAGE') || userStore.isSuperAdmin"
                @click="showPermissionsModal(role)" 
                class="btn btn-sm btn-outline-success flex-fill"
              >
                <i class="bi bi-key me-1"></i>權限
              </button>
              <button 
                v-if="(userStore.hasPermission('ROLE_DELETE') || userStore.isSuperAdmin) && !isSystemRole(role.roleName)"
                @click="handleDelete(role.roleId)" 
                class="btn btn-sm btn-outline-danger"
              >
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 創建/編輯角色 Modal -->
    <div class="modal fade" id="roleModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ isEdit ? '編輯角色' : '新增角色' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">角色名稱 *</label>
              <input 
                v-model="form.roleName" 
                type="text" 
                class="form-control"
                placeholder="例如: EDITOR"
                :disabled="isEdit"
              >
            </div>
            
            <div class="mb-3">
              <label class="form-label">角色描述</label>
              <textarea 
                v-model="form.description" 
                class="form-control" 
                rows="3"
                placeholder="描述這個角色的功能..."
              ></textarea>
            </div>
            
            <div class="mb-3">
              <label class="form-label">選擇權限</label>
              <div class="border rounded p-3" style="max-height: 300px; overflow-y: auto;">
                <div class="row g-2">
                  <div 
                    v-for="permission in allPermissions" 
                    :key="permission.permissionId"
                    class="col-md-6"
                  >
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="checkbox" 
                        :value="permission.permissionId"
                        v-model="form.permissionIds"
                        :id="'perm-' + permission.permissionId"
                      >
                      <label class="form-check-label" :for="'perm-' + permission.permissionId">
                        <strong>{{ permission.permissionCode }}</strong>
                        <br>
                        <small class="text-muted">{{ permission.description }}</small>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div class="mt-2">
                <button @click="selectAllPermissions" class="btn btn-sm btn-outline-primary me-2">
                  全選
                </button>
                <button @click="clearAllPermissions" class="btn btn-sm btn-outline-secondary">
                  清空
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              取消
            </button>
            <button 
              type="button" 
              class="btn btn-primary" 
              @click="handleSubmit"
              :disabled="!form.roleName"
            >
              {{ isEdit ? '更新' : '創建' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 管理權限 Modal -->
    <div class="modal fade" id="permissionsModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              管理權限 - {{ selectedRole?.roleName }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-md-6">
                <h6 class="text-success">
                  <i class="bi bi-check-circle me-2"></i>
                  已擁有的權限 ({{ currentPermissions.length }})
                </h6>
                <div class="border rounded p-3" style="max-height: 400px; overflow-y: auto;">
                  <div v-if="currentPermissions.length === 0" class="text-muted text-center py-3">
                    無權限
                  </div>
                  <div v-else>
                    <div 
                      v-for="permission in currentPermissions" 
                      :key="permission.permissionId"
                      class="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded"
                    >
                      <div>
                        <strong>{{ permission.permissionCode }}</strong>
                        <br>
                        <small class="text-muted">{{ permission.description }}</small>
                      </div>
                      <button 
                        @click="removePermissionFromRole(permission.permissionId)"
                        class="btn btn-sm btn-outline-danger"
                      >
                        <i class="bi bi-dash-circle"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="col-md-6">
                <h6 class="text-primary">
                  <i class="bi bi-plus-circle me-2"></i>
                  可添加的權限
                </h6>
                <div class="border rounded p-3" style="max-height: 400px; overflow-y: auto;">
                  <div v-if="availablePermissions.length === 0" class="text-muted text-center py-3">
                    已擁有所有權限
                  </div>
                  <div v-else>
                    <div 
                      v-for="permission in availablePermissions" 
                      :key="permission.permissionId"
                      class="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded"
                    >
                      <div>
                        <strong>{{ permission.permissionCode }}</strong>
                        <br>
                        <small class="text-muted">{{ permission.description }}</small>
                      </div>
                      <button 
                        @click="addPermissionToRole(permission.permissionId)"
                        class="btn btn-sm btn-outline-success"
                      >
                        <i class="bi bi-plus-circle"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              關閉
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '@/store/userStore';
import { roleApi } from '@/api/roleApi';
import { permissionApi } from '@/api/permissionApi';
import { Modal } from 'bootstrap';
// ✅ 引入 SweetAlert2
import { 
  showSuccess, 
  showError, 
  showDeleteConfirm,
  showLoading,
  closeLoading,
  showToast,
  showWarning
} from '@/utils/alert';

const userStore = useUserStore();
const loading = ref(false);
const roles = ref([]);
const allPermissions = ref([]);
const selectedRole = ref(null);
const isEdit = ref(false);

const form = ref({
  roleName: '',
  description: '',
  permissionIds: []
});

let roleModal = null;
let permissionsModal = null;

const currentPermissions = computed(() => {
  return selectedRole.value?.permissions || [];
});

const availablePermissions = computed(() => {
  const currentIds = currentPermissions.value.map(p => p.permissionId);
  return allPermissions.value.filter(p => !currentIds.includes(p.permissionId));
});

const getRoleHeaderClass = (roleName) => {
  const classes = {
    'SUPER_ADMIN': 'bg-danger',
    'ADMIN': 'bg-warning',
    'USER': 'bg-primary',
    'GUEST': 'bg-secondary'
  };
  return classes[roleName] || 'bg-info';
};

const getRoleIcon = (roleName) => {
  const icons = {
    'SUPER_ADMIN': 'bi bi-star-fill',
    'ADMIN': 'bi bi-shield-fill-check',
    'USER': 'bi bi-person-fill',
    'GUEST': 'bi bi-eye-fill'
  };
  return icons[roleName] || 'bi bi-shield-lock';
};

const isSystemRole = (roleName) => {
  return ['SUPER_ADMIN', 'ADMIN', 'USER', 'GUEST'].includes(roleName);
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-TW');
};

// ✅ 獲取角色列表 - 添加錯誤提示
const fetchRoles = async () => {
  loading.value = true;
  try {
    const response = await roleApi.getAllRoles();
    if (response.success) {
      roles.value = response.data;
    } else {
      showError('獲取角色列表失敗: ' + (response.message || '未知錯誤'));
    }
  } catch (error) {
    console.error('獲取角色列表失敗:', error);
    showError('獲取角色列表失敗: ' + (error.message || '請檢查網路連線'));
  } finally {
    loading.value = false;
  }
};

// ✅ 獲取權限列表 - 添加錯誤提示
const fetchPermissions = async () => {
  try {
    const response = await permissionApi.getAllPermissions();
    if (response.success) {
      allPermissions.value = response.data;
    }
  } catch (error) {
    console.error('獲取權限列表失敗:', error);
    showError('獲取權限列表失敗');
  }
};


const showCreateModal = () => {
  isEdit.value = false;
  form.value = {
    roleName: '',
    description: '',
    permissionIds: []
  };
  roleModal.show();
};

const showEditModal = (role) => {
  isEdit.value = true;
  form.value = {
    roleName: role.roleName,
    description: role.description,
    permissionIds: role.permissions?.map(p => p.permissionId) || []
  };
  selectedRole.value = role;
  roleModal.show();
};

const showPermissionsModal = (role) => {
  selectedRole.value = role;
  permissionsModal.show();
};

const selectAllPermissions = () => {
  form.value.permissionIds = allPermissions.value.map(p => p.permissionId);
};

const clearAllPermissions = () => {
  form.value.permissionIds = [];
};

// ✅ 提交表單 - 使用 SweetAlert2
const handleSubmit = async () => {
  // 驗證
  if (!form.value.roleName || form.value.roleName.trim() === '') {
    showWarning('請輸入角色名稱');
    return;
  }

  try {
    showLoading(isEdit.value ? '正在更新角色...' : '正在創建角色...');
    
    let response;
    
    if (isEdit.value) {
      response = await roleApi.updateRole(selectedRole.value.roleId, {
        description: form.value.description,
        permissionIds: form.value.permissionIds
      });
    } else {
      response = await roleApi.createRole(form.value);
    }
    
    closeLoading();
    
    if (response.success) {
      await showSuccess(
        isEdit.value ? '角色已成功更新' : '角色已成功創建',
        '操作成功'
      );
      roleModal.hide();
      fetchRoles();
    } else {
      showError('操作失敗: ' + (response.message || '未知錯誤'));
    }
  } catch (error) {
    closeLoading();
    console.error('操作失敗:', error);
    showError('操作失敗: ' + (error.message || '請檢查網路連線'));
  }
};

// ✅ 添加權限 - 使用 Toast
const addPermissionToRole = async (permissionId) => {
  try {
    const response = await roleApi.addPermissions(selectedRole.value.roleId, [permissionId]);
    
    if (response.success) {
      // 更新本地數據
      const permission = allPermissions.value.find(p => p.permissionId === permissionId);
      if (permission) {
        selectedRole.value.permissions.push(permission);
      }
      
      showToast('權限已添加', 'success');
      fetchRoles();
    } else {
      showError('添加權限失敗: ' + (response.message || '未知錯誤'));
    }
  } catch (error) {
    console.error('添加權限失敗:', error);
    showError('添加權限失敗: ' + (error.message || '請檢查網路連線'));
  }
};

// ✅ 移除權限 - 使用 Toast
const removePermissionFromRole = async (permissionId) => {
  try {
    const response = await roleApi.removePermissions(selectedRole.value.roleId, [permissionId]);
    
    if (response.success) {
      // 更新本地數據
      selectedRole.value.permissions = selectedRole.value.permissions.filter(
        p => p.permissionId !== permissionId
      );
      
      showToast('權限已移除', 'success');
      fetchRoles();
    } else {
      showError('移除權限失敗: ' + (response.message || '未知錯誤'));
    }
  } catch (error) {
    console.error('移除權限失敗:', error);
    showError('移除權限失敗: ' + (error.message || '請檢查網路連線'));
  }
};

// ✅ 刪除角色 - 使用 SweetAlert2
const handleDelete = async (roleId) => {
  const role = roles.value.find(r => r.roleId === roleId);
  const roleName = role?.roleName || '此角色';
  
  const result = await showDeleteConfirm(
    `刪除 "${roleName}" 後，所有擁有此角色的用戶將失去相關權限！此操作無法復原。`
  );
  
  if (result.isConfirmed) {
    try {
      showLoading('正在刪除角色...');
      const response = await roleApi.deleteRole(roleId);
      closeLoading();
      
      if (response.success) {
        await showSuccess('角色已成功刪除');
        fetchRoles();
      } else {
        showError('刪除角色失敗: ' + (response.message || '未知錯誤'));
      }
    } catch (error) {
      closeLoading();
      console.error('刪除角色失敗:', error);
      showError('刪除角色失敗: ' + (error.message || '請檢查網路連線'));
    }
  }
};

onMounted(() => {
  fetchRoles();
  fetchPermissions();
  
  // 初始化 Bootstrap Modals
  roleModal = new Modal(document.getElementById('roleModal'));
  permissionsModal = new Modal(document.getElementById('permissionsModal'));
});
</script>

<style scoped>
.card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}

.permissions-list .badge {
  font-size: 0.75rem;
}

.form-check-label {
  cursor: pointer;
  user-select: none;
}

.form-check-label small {
  display: block;
  font-size: 0.75rem;
}
</style>