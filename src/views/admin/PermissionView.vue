<template>
  <div class="permission-view py-4 mt-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1>
        <i class="bi bi-key me-2"></i>
        權限列表
      </h1>
      <div class="d-flex gap-2">
        <div class="input-group" style="width: 300px;">
          <span class="input-group-text">
            <i class="bi bi-search"></i>
          </span>
          <input 
            v-model="searchKeyword"
            type="text" 
            class="form-control" 
            placeholder="搜尋權限代碼或描述..."
          >
        </div>
      </div>
    </div>
    
    <!-- 權限分類標籤 -->
    <div class="mb-4">
      <div class="btn-group" role="group">
        <button 
          v-for="category in categories" 
          :key="category.value"
          type="button" 
          class="btn"
          :class="selectedCategory === category.value ? 'btn-primary' : 'btn-outline-primary'"
          @click="selectedCategory = category.value"
        >
          <i :class="category.icon" class="me-2"></i>
          {{ category.label }}
        </button>
      </div>
    </div>
    
    <!-- 載入中 -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">載入中...</span>
      </div>
    </div>
    
    <!-- 權限列表 -->
    <div v-else class="row g-4">
      <div v-if="filteredPermissions.length === 0" class="col-12 text-center py-5 text-muted">
        <i class="bi bi-inbox fs-1"></i>
        <p class="mt-3">沒有找到權限</p>
      </div>
      
      <div v-else v-for="group in groupedPermissions" :key="group.category" class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header" :class="getCategoryHeaderClass(group.category)">
            <h5 class="mb-0 text-white">
              <i :class="getCategoryIcon(group.category)" class="me-2"></i>
              {{ getCategoryLabel(group.category) }}
            </h5>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 50px;">ID</th>
                    <th style="width: 250px;">權限代碼</th>
                    <th>描述</th>
                    <th style="width: 150px;">使用角色</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="permission in group.permissions" :key="permission.permissionId">
                    <td>{{ permission.permissionId }}</td>
                    <td>
                      <code class="text-primary">{{ permission.permissionCode }}</code>
                    </td>
                    <td>{{ permission.description }}</td>
                    <td>
                      <button 
                        @click="showRolesUsingPermission(permission)"
                        class="btn btn-sm btn-outline-secondary"
                      >
                        <i class="bi bi-eye me-1"></i>
                        查看角色
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 權限統計 -->
    <div class="row g-4 mt-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm text-center">
          <div class="card-body">
            <i class="bi bi-key fs-1 text-primary"></i>
            <h3 class="mt-3">{{ permissions.length }}</h3>
            <p class="text-muted mb-0">總權限數</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm text-center">
          <div class="card-body">
            <i class="bi bi-people fs-1 text-success"></i>
            <h3 class="mt-3">{{ userPermissionCount }}</h3>
            <p class="text-muted mb-0">用戶管理</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm text-center">
          <div class="card-body">
            <i class="bi bi-shield-lock fs-1 text-warning"></i>
            <h3 class="mt-3">{{ rolePermissionCount }}</h3>
            <p class="text-muted mb-0">角色管理</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm text-center">
          <div class="card-body">
            <i class="bi bi-gear fs-1 text-info"></i>
            <h3 class="mt-3">{{ systemPermissionCount }}</h3>
            <p class="text-muted mb-0">系統管理</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 使用此權限的角色 Modal -->
    <div class="modal fade" id="rolesModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              使用此權限的角色
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div v-if="selectedPermission" class="mb-3">
              <h6>權限代碼：</h6>
              <code class="text-primary fs-5">{{ selectedPermission.permissionCode }}</code>
              <p class="text-muted mt-2">{{ selectedPermission.description }}</p>
            </div>
            
            <h6>使用此權限的角色：</h6>
            <div v-if="rolesUsingPermission.length === 0" class="text-muted">
              暫無角色使用此權限
            </div>
            <div v-else class="list-group">
              <div 
                v-for="role in rolesUsingPermission" 
                :key="role.roleId"
                class="list-group-item"
              >
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <span class="badge" :class="getRoleBadgeClass(role.roleName)">
                      {{ role.roleName }}
                    </span>
                    <span class="ms-2 text-muted">{{ role.description }}</span>
                  </div>
                  <span class="badge bg-secondary">
                    {{ role.permissions?.length || 0 }} 個權限
                  </span>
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
import { permissionApi } from '@/api/permissionApi';
import { roleApi } from '@/api/roleApi';
import { Modal } from 'bootstrap';

const loading = ref(false);
const permissions = ref([]);
const roles = ref([]);
const searchKeyword = ref('');
const selectedCategory = ref('all');
const selectedPermission = ref(null);
const rolesUsingPermission = ref([]);

const categories = [
  { value: 'all', label: '全部', icon: 'bi bi-list' },
  { value: 'USER', label: '用戶管理', icon: 'bi bi-people' },
  { value: 'ROLE', label: '角色管理', icon: 'bi bi-shield-lock' },
  { value: 'CONTENT', label: '內容管理', icon: 'bi bi-file-text' },
  { value: 'SYSTEM', label: '系統管理', icon: 'bi bi-gear' },
  { value: 'REPORT', label: '報表管理', icon: 'bi bi-graph-up' }
];

let rolesModal = null;

const filteredPermissions = computed(() => {
  let result = permissions.value;
  
  // 按分類篩選
  if (selectedCategory.value !== 'all') {
    result = result.filter(p => 
      p.permissionCode.startsWith(selectedCategory.value)
    );
  }
  
  // 按關鍵字搜尋
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(p => 
      p.permissionCode.toLowerCase().includes(keyword) ||
      p.description.toLowerCase().includes(keyword)
    );
  }
  
  return result;
});

const groupedPermissions = computed(() => {
  const groups = {};
  
  filteredPermissions.value.forEach(permission => {
    const category = permission.permissionCode.split('_')[0];
    if (!groups[category]) {
      groups[category] = {
        category,
        permissions: []
      };
    }
    groups[category].permissions.push(permission);
  });
  
  return Object.values(groups);
});

const userPermissionCount = computed(() => {
  return permissions.value.filter(p => p.permissionCode.startsWith('USER')).length;
});

const rolePermissionCount = computed(() => {
  return permissions.value.filter(p => p.permissionCode.startsWith('ROLE')).length;
});

const systemPermissionCount = computed(() => {
  return permissions.value.filter(p => p.permissionCode.startsWith('SYSTEM')).length;
});

const getCategoryLabel = (category) => {
  const labels = {
    'USER': '用戶管理',
    'ROLE': '角色管理',
    'CONTENT': '內容管理',
    'SYSTEM': '系統管理',
    'REPORT': '報表管理'
  };
  return labels[category] || category;
};

const getCategoryIcon = (category) => {
  const icons = {
    'USER': 'bi bi-people',
    'ROLE': 'bi bi-shield-lock',
    'CONTENT': 'bi bi-file-text',
    'SYSTEM': 'bi bi-gear',
    'REPORT': 'bi bi-graph-up'
  };
  return icons[category] || 'bi bi-key';
};

const getCategoryHeaderClass = (category) => {
  const classes = {
    'USER': 'bg-success',
    'ROLE': 'bg-warning',
    'CONTENT': 'bg-info',
    'SYSTEM': 'bg-danger',
    'REPORT': 'bg-primary'
  };
  return classes[category] || 'bg-secondary';
};

const getRoleBadgeClass = (roleName) => {
  const classes = {
    'SUPER_ADMIN': 'bg-danger',
    'ADMIN': 'bg-warning text-dark',
    'USER': 'bg-primary',
    'GUEST': 'bg-secondary'
  };
  return classes[roleName] || 'bg-info';
};

const fetchPermissions = async () => {
  loading.value = true;
  try {
    const response = await permissionApi.getAllPermissions();
    if (response.success) {
      permissions.value = response.data;
    }
  } catch (error) {
    console.error('獲取權限列表失敗:', error);
    alert('獲取權限列表失敗');
  } finally {
    loading.value = false;
  }
};

const fetchRoles = async () => {
  try {
    const response = await roleApi.getAllRoles();
    if (response.success) {
      roles.value = response.data;
    }
  } catch (error) {console.error('獲取角色列表失敗:', error);
  }
};

const showRolesUsingPermission = (permission) => {
  selectedPermission.value = permission;
  
  // 找出使用此權限的角色
  rolesUsingPermission.value = roles.value.filter(role => 
    role.permissions?.some(p => p.permissionId === permission.permissionId)
  );
  
  rolesModal.show();
};

onMounted(() => {
  fetchPermissions();
  fetchRoles();
  
  // 初始化 Bootstrap Modal
  rolesModal = new Modal(document.getElementById('rolesModal'));
});
</script>

<style scoped>
code {
  background-color: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.9rem;
}

.btn-group .btn {
  border-radius: 0;
}

.btn-group .btn:first-child {
  border-top-left-radius: 0.375rem;
  border-bottom-left-radius: 0.375rem;
}

.btn-group .btn:last-child {
  border-top-right-radius: 0.375rem;
  border-bottom-right-radius: 0.375rem;
}

.list-group-item {
  transition: background-color 0.2s;
}

.list-group-item:hover {
  background-color: #f8f9fa;
}
</style>