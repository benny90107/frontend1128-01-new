<template>
  <div class="user-manage py-4 mt-5">
    <!-- py-4: Padding Y-axis (垂直方向內距)。在元素內部上下增加間距（等級 4）。

mt-5: Margin Top (上方外距)。在元素外部上方增加間距（等級 5，通常比較寬）。 -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <!-- 這是一個非常經典的「抬頭列」排版方式：

d-flex: 啟用 Flexbox 排版模式。這讓裡面的子元素可以橫向排列。

justify-content-between:讓子元素左右分散對齊。例如：左邊放標題，右邊放按鈕，中間會自動留白。

align-items-center: 讓子元素在垂直方向置中對齊。

mb-4: Margin Bottom (下方外距)。在元素下方增加間距。 -->
      <h1>
        <i class="bi bi-people me-2"></i>
        用戶管理
      </h1>
      <!-- <h1>: 網頁中最大的標題字。 -->

<!-- <i>: 傳統上指斜體，但現代網頁開發常拿來放圖示 (Icon)。

bi bi-people: 呼叫 Bootstrap Icons 裡的「人群/使用者」圖示。

me-2: Margin End (尾端外距，即右側)。在圖示右邊加一點空隙，讓圖示不要跟後面的文字黏在一起。 -->
      <div class="d-flex gap-2">
        <button 
          v-if="selectedUsers.length > 0"
          @click="handleBatchDelete" 
          class="btn btn-danger"
        >
          <i class="bi bi-trash me-2"></i>
          批量刪除 ({{ selectedUsers.length }})
        </button>
      </div>
    </div>
    
    <!-- 搜尋和篩選 -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <div class="input-group">
              <span class="input-group-text">
                <i class="bi bi-search"></i>
              </span>
              <input 
                v-model="searchKeyword"
                @keyup.enter="handleSearch"
                type="text" 
                class="form-control" 
                placeholder="搜尋帳號、姓名或信箱..."
              >
            </div>
          </div>
          <div class="col-md-3">
            <select v-model="filterRole" @change="fetchUsers" class="form-select">
              <option value="">所有角色</option>
              <option v-for="role in roles" :key="role.roleId" :value="role.roleId">
                {{ role.roleName }}
              </option>
            </select>
          </div>
          <div class="col-md-2">
            <select v-model="pageSize" @change="fetchUsers" class="form-select">
              <option :value="10">10 筆/頁</option>
              <option :value="20">20 筆/頁</option>
              <option :value="50">50 筆/頁</option>
            </select>
          </div>
          <div class="col-md-3">
            <button @click="handleSearch" class="btn btn-primary w-100">
              <i class="bi bi-search me-2"></i>搜尋
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 用戶列表 -->
    <div class="card border-0 shadow-sm">
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">載入中...</span>
          </div>
        </div>
        
        <div v-else-if="users.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-inbox fs-1"></i>
          <p class="mt-3">沒有找到用戶</p>
        </div>
        
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle">
            <thead class="table-light">
              <tr>
                <th style="width: 50px;">
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    @change="toggleSelectAll"
                    :checked="isAllSelected"
                  >
                </th>
                <th>用戶ID</th>
                <th>帳號</th>
                <th>用戶名稱</th>
                <th>信箱</th>
                <th>角色</th>
               <th>註冊時間</th>
                <th style="width: 200px;">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.userId">
                <td>
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    :value="user.userId"
                    v-model="selectedUsers"
                  >
                </td>
                <td>{{ user.userId }}</td>
                <td>
                  <strong>{{ user.account }}</strong>
                </td>
                <td>{{ user.userName }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span 
                    v-for="role in user.roles" 
                    :key="role.roleId"
                    class="badge me-1"
                    :class="getRoleBadgeClass(role.roleName)"
                  >
                    {{ role.roleName }}
                  </span>
                  <span v-if="!user.roles || user.roles.length === 0" class="text-muted">
                    未分配
                  </span>
                </td>
                <td>{{ formatDate(user.userCreateAt) }}</td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button 
                      @click="showUserDetail(user.userId)"
                      class="btn btn-outline-primary"
                      title="查看詳情"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                    <button 
                      @click="showAssignRoleModal(user)"
                      class="btn btn-outline-success"
                      title="分配角色"
                    >
                      <i class="bi bi-shield-plus"></i>
                    </button>
                    <button 
                v-if="canManageUserLock(user)"
                @click="handleToggleLock(user)"
                :class="['btn', 'btn-sm', user.locked ? 'btn-success' : 'btn-warning']"
                :title="user.locked ? '解鎖帳號' : '鎖定帳號'"
            >
                <i :class="['bi', user.locked ? 'bi-unlock' : 'bi-lock']"></i>
            </button>
    <!-- ✅✅✅ 修改：加入 canResetPassword 檢查 -->
    <button 
      v-if="canResetPassword(user)"
      @click="showResetPasswordModal(user)"
      class="btn btn-outline-warning"
      title="重設密碼"
    >
                      <i class="bi bi-key"></i>
                    </button>
            <!-- ✅ 刪除按鈕：只有 USER 和 GUEST 才顯示 -->
            <button 
              v-if="canDeleteUser(user)"
              class="btn btn-sm btn-danger" 
              @click="handleDelete(user.userId)">
              <i class="bi bi-trash"></i> 
            </button>
            
            <!-- ❌ 不能刪除的提示 -->
            <span 
              v-else 
              class="text-muted small">
              <i class="bi bi-shield-lock"></i> 受保護
            </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- 分頁 -->
        <nav v-if="totalPages > 1" class="mt-4">
          <ul class="pagination justify-content-center">
            <li class="page-item" :class="{ disabled: currentPage === 0 }">
              <a class="page-link" href="#" @click.prevent="changePage(currentPage - 1)">
                上一頁
              </a>
            </li>
            <li 
              v-for="page in displayPages" 
              :key="page"
              class="page-item"
              :class="{ active: page === currentPage }"
            >
              <a class="page-link" href="#" @click.prevent="changePage(page)">
                {{ page + 1 }}
              </a>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages - 1 }">
              <a class="page-link" href="#" @click.prevent="changePage(currentPage + 1)">
                下一頁
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    
    <!-- 分配角色 Modal -->
<div class="modal fade" id="assignRoleModal" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">分配角色</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">
        <p class="text-muted">
          為 <strong>{{ selectedUser?.userName }}</strong> 分配角色
        </p>
        
        <!-- ✅ 如果是 ADMIN，顯示提示 -->
        <div v-if="userStore.isAdmin && !userStore.isSuperAdmin" class="alert alert-info small">
          <i class="bi bi-info-circle me-2"></i>
          您只能分配 USER 和 GUEST 角色
        </div>
        
        <!-- ✅ 改用 availableRoles -->
        <div v-for="role in roles" :key="role.roleId" class="form-check">
          <input 
            class="form-check-input" 
            type="checkbox" 
            :value="role.roleId"
            v-model="selectedRoleIds"
            :id="'role-' + role.roleId"
            :disabled="!isRoleAssignable(role)"
          >
          <label 
            class="form-check-label" 
            :for="'role-' + role.roleId"
            :class="{ 'text-muted': !isRoleAssignable(role) }"
          >
            <span class="badge" :class="getRoleBadgeClass(role.roleName)">
              {{ role.roleName }}
            </span>
            <span class="ms-2">{{ role.description }}</span>
            <!-- ✅ 受保護標記 -->
            <span v-if="!isRoleAssignable(role)" class="badge bg-secondary ms-2">
              <i class="bi bi-shield-lock me-1"></i>受保護
            </span>
          </label>
        </div>
        
        <!-- ✅ 如果沒有可分配的角色 -->
        <div v-if="availableRoles.length === 0" class="text-center text-muted py-3">
          <i class="bi bi-exclamation-circle fs-1"></i>
          <p class="mt-2">您沒有權限分配任何角色</p>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
          取消
        </button>
        <button 
          type="button" 
          class="btn btn-primary" 
          @click="handleAssignRole"
          :disabled="selectedRoleIds.length === 0"
        >
          確定分配
        </button>
      </div>
    </div>
  </div>
</div>
    
    <!-- 重設密碼 Modal -->
    <div class="modal fade" id="resetPasswordModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">重設密碼</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p class="text-muted">
              為 <strong>{{ selectedUser?.userName }}</strong> 重設密碼
            </p>
            <div class="mb-3">
              <label class="form-label">新密碼</label>
              <input 
                v-model="newPassword" 
                type="password" 
                class="form-control"
                placeholder="請輸入新密碼（至少6個字元）"
              >
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              取消
            </button>
            <button type="button" class="btn btn-warning" @click="handleResetPassword">
              重設密碼
            </button>
          </div>
        </div>
      </div>
    </div>
<!-- 用戶詳情 Modal - 優化版本 -->
<div class="modal fade" id="userDetailModal" tabindex="-1">
  <div class="modal-dialog modal-lg">
    <div class="modal-content">
      <div class="modal-header bg-gradient-primary text-white border-0">
        <h5 class="modal-title">
          <i class="bi bi-person-circle me-2"></i>
          用戶詳細資料
        </h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      
      <div class="modal-body p-0">
        <!-- 載入中 -->
        <div v-if="loadingDetail" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">載入中...</span>
          </div>
          <p class="text-muted mt-3">正在載入用戶資料...</p>
        </div>
        
        <!-- 用戶詳情內容 -->
        <div v-else-if="userDetail" class="user-detail">
          <!-- 🎨 用戶頭像卡片 - 優化版 -->
          <div class="user-header-card">
            <div class="avatar-wrapper">
              <div class="avatar-circle">
                <i class="bi bi-person-fill"></i>
              </div>
            </div>
            <h3 class="user-name">{{ userDetail.userName }}</h3>
            <p class="user-account">@{{ userDetail.account }}</p>
            
            <!-- 用戶狀態標籤 -->
            <div class="status-badges">
              <span 
                class="badge status-badge"
                :class="userDetail.locked ? 'badge-locked' : 'badge-active'"
              >
                <i :class="userDetail.locked ? 'bi bi-lock-fill' : 'bi bi-unlock-fill'"></i>
                {{ userDetail.locked ? '已鎖定' : '正常使用' }}
              </span>
            </div>
          </div>
          
          <div class="p-4">
            <!-- 🎨 基本資訊 - 優化版 -->
            <div class="info-section">
              <h6 class="section-title">
                <i class="bi bi-person-badge me-2"></i>
                基本資訊
              </h6>
              <div class="info-grid">
                <div class="info-card">
                  <div class="info-icon bg-primary-soft">
                    <i class="bi bi-hash text-primary"></i>
                  </div>
                  <div class="info-content">
                    <label>用戶ID</label>
                    <p>{{ userDetail.userId }}</p>
                  </div>
                </div>
                
                <div class="info-card">
                  <div class="info-icon bg-success-soft">
                    <i class="bi bi-person text-success"></i>
                  </div>
                  <div class="info-content">
                    <label>帳號</label>
                    <p>{{ userDetail.account }}</p>
                  </div>
                </div>
                
                <div class="info-card">
                  <div class="info-icon bg-info-soft">
                    <i class="bi bi-person-circle text-info"></i>
                  </div>
                  <div class="info-content">
                    <label>用戶名稱</label>
                    <p>{{ userDetail.userName }}</p>
                  </div>
                </div>
                
                <div class="info-card">
                  <div class="info-icon bg-warning-soft">
                    <i class="bi bi-envelope text-warning"></i>
                  </div>
                  <div class="info-content">
                    <label>信箱</label>
                    <p class="d-flex align-items-center justify-content-between">
                      <span class="text-truncate me-2">{{ userDetail.email }}</span>
                      <button 
                        @click="copyToClipboard(userDetail.email)" 
                        class="btn btn-sm btn-light copy-btn"
                        title="複製信箱"
                      >
                        <i class="bi bi-clipboard"></i>
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 🎨 角色與權限 - 優化版 -->
            <div class="info-section">
              <h6 class="section-title">
                <i class="bi bi-shield-lock me-2"></i>
                角色與權限
              </h6>
              
              <div class="roles-container">
                <label class="sub-label">當前角色</label>
                <div class="roles-list">
                  <span 
                    v-for="role in userDetail.roles" 
                    :key="role.roleId"
                    class="role-badge"
                    :class="getRoleBadgeClass(role.roleName)"
                  >
                    <i class="bi bi-shield-fill me-1"></i>
                    {{ role.roleName }}
                  </span>
                  <span v-if="!userDetail.roles || userDetail.roles.length === 0" class="text-muted">
                    <i class="bi bi-exclamation-circle me-1"></i>
                    未分配角色
                  </span>
                </div>
              </div>
              
              <div v-if="userDetail.permissions && userDetail.permissions.length > 0" class="permissions-container">
                <label class="sub-label">
                  擁有權限 
                  <span class="badge bg-secondary ms-2">{{ userDetail.permissions.length }}</span>
                </label>
                <div class="permissions-grid-new">
                  <span 
                    v-for="permission in userDetail.permissions" 
                    :key="permission.permissionId"
                    class="permission-tag"
                    :title="permission.description"
                  >
                    <i class="bi bi-key-fill me-1"></i>
                    {{ permission.permissionCode }}
                  </span>
                </div>
              </div>
            </div>
            
            <!-- 🎨 時間資訊 - 優化版 -->
            <div class="info-section">
              <h6 class="section-title">
                <i class="bi bi-clock-history me-2"></i>
                時間記錄
              </h6>
              <div class="time-grid">
                <div class="time-card">
                  <i class="bi bi-calendar-plus time-icon text-primary"></i>
                  <div>
                    <label>註冊時間</label>
                    <p>{{ formatDate(userDetail.userCreateAt) }}</p>
                  </div>
                </div>
                
                <div class="time-card">
                  <i class="bi bi-calendar-check time-icon text-success"></i>
                  <div>
                    <label>最後更新</label>
                    <p>{{ formatDate(userDetail.userUpdateAt) }}</p>
                  </div>
                </div>
                
                <div v-if="userDetail.lastLoginAt" class="time-card">
                  <i class="bi bi-box-arrow-in-right time-icon text-info"></i>
                  <div>
                    <label>最後登入</label>
                    <p>{{ formatDate(userDetail.lastLoginAt) }}</p>
                  </div>
                </div>
                
                <div v-if="userDetail.lastLoginIp" class="time-card">
                  <i class="bi bi-globe time-icon text-warning"></i>
                  <div>
                    <label>登入IP</label>
                    <p><code class="ip-code">{{ userDetail.lastLoginIp }}</code></p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 🎨 帳號控制 - 優化版 -->
            <div v-if="canManageUserLock(userDetail)" class="info-section">
              <h6 class="section-title text-danger">
                <i class="bi bi-shield-exclamation me-2"></i>
                帳號控制
              </h6>
              
              <div class="control-actions">
                <!-- 鎖定/解鎖按鈕 -->
                <button 
                  v-if="!userDetail.locked"
                  @click="handleLockUser(userDetail.userId)"
                  class="control-btn btn-lock"
                >
                  <i class="bi bi-lock-fill me-2"></i>
                  鎖定帳號
                </button>
                
                <button 
                  v-else
                  @click="handleUnlockUser(userDetail.userId)"
                  class="control-btn btn-unlock"
                >
                  <i class="bi bi-unlock-fill me-2"></i>
                  解鎖帳號
                </button>
              </div>
              
              <div class="alert alert-warning-custom">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                <div>
                  <strong>注意事項</strong>
                  <p class="mb-0 mt-1">鎖定帳號後，用戶將無法登入系統。請謹慎操作。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 錯誤訊息 -->
        <div v-else class="text-center py-5 text-muted">
          <i class="bi bi-exclamation-triangle fs-1"></i>
          <p class="mt-3">無法載入用戶資料</p>
        </div>
      </div>
      
      <div class="modal-footer bg-light border-0">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
          <i class="bi bi-x-circle me-2"></i>
          關閉
        </button>
        <button 
          v-if="userDetail && canResetPassword(userDetail)"
          type="button" 
          class="btn btn-warning"
          @click="switchToResetPassword"
        >
          <i class="bi bi-key me-2"></i>
          重設密碼
        </button>
        <button 
          v-if="userDetail"
          type="button" 
          class="btn btn-success"
          @click="switchToAssignRole"
        >
          <i class="bi bi-shield-plus me-2"></i>
          分配角色
        </button>
      </div>
    </div>
  </div>
</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { userManageApi } from '@/api/userManageApi';
import { roleApi } from '@/api/roleApi';
import { Modal } from 'bootstrap';
import { useUserStore } from '@/store/userStore';
import { 
  showSuccess, 
  showError, 
  showDeleteConfirm, 
  showConfirm,
  showLoading,
  closeLoading,
  showToast
} from '@/utils/alert';
const userStore = useUserStore();

// ✅ 判斷是否可以刪除該用戶
const canDeleteUser = (user) => {
  // 如果是超級管理員，可以刪除任何人
  if (userStore.isSuperAdmin) {
    return true;
  }
  
  // 如果是 ADMIN，只能刪除 USER 和 GUEST
  if (userStore.isAdmin) {
    if (!user.roles || user.roles.length === 0) {
      return true; // 沒有角色的可以刪
    }
    
    // 檢查是否所有角色都是 USER 或 GUEST
    return user.roles.every(role => {
      const roleName = role.roleName.toUpperCase();
      return roleName === 'USER' || roleName === 'GUEST';
    });
  }
  
  // 其他人不能刪除
  return false;
};
// ✅✅✅ 新增：判斷是否可以重設該用戶的密碼
const canResetPassword = (user) => {
  // 如果是超級管理員，可以重設任何人的密碼
  if (userStore.isSuperAdmin) {
    return true;
  }
  
  // 如果是 ADMIN，只能重設 USER 和 GUEST 的密碼
  if (userStore.isAdmin) {
    if (!user.roles || user.roles.length === 0) {
      return true; // 沒有角色的可以重設
    }
    
    // 檢查是否所有角色都是 USER 或 GUEST
    return user.roles.every(role => {
      const roleName = role.roleName.toUpperCase();
      return roleName === 'USER' || roleName === 'GUEST';
    });
  }
  
  // 其他人不能重設密碼
  return false;
};
// ✅✅✅ 新增：判斷角色是否可以分配
const isRoleAssignable = (role) => {
  // 超級管理員可以分配所有角色
  if (userStore.isSuperAdmin) {
    return true;
  }
  
  // ADMIN 只能分配 USER 和 GUEST
  if (userStore.isAdmin) {
    const roleName = role.roleName.toUpperCase();
    return roleName === 'USER' || roleName === 'GUEST';
  }
  
  // 其他人不能分配任何角色
  return false;
};
// ✅✅✅ 新增：過濾可分配的角色
const availableRoles = computed(() => {
  // 如果是超級管理員，可以分配所有角色
  if (userStore.isSuperAdmin) {
    return roles.value;
  }
  
  // 如果是 ADMIN，只能分配 USER 和 GUEST
  if (userStore.isAdmin) {
    return roles.value.filter(role => {
      const roleName = role.roleName.toUpperCase();
      return roleName === 'USER' || roleName === 'GUEST';
    });
  }
  
  // 其他人沒有權限分配角色
  return [];
});
// ✅✅✅ 新增：判斷是否可以管理用戶的鎖定狀態
const canManageUserLock = (user) => {
  // 超級管理員可以管理所有人
  if (userStore.isSuperAdmin) {
    return true;
  }
  
  // ADMIN 只能管理 USER 和 GUEST
  if (userStore.isAdmin) {
    if (!user.roles || user.roles.length === 0) {
      return true;
    }
    
    return user.roles.every(role => {
      const roleName = role.roleName.toUpperCase();
      return roleName === 'USER' || roleName === 'GUEST';
    });
  }
  
  return false;
};

// ✅ 鎖定用戶 - 使用漂亮的彈窗
const handleLockUser = async (userId) => {
  const result = await showConfirm(
    '鎖定後該用戶將無法登入系統，確定要繼續嗎?',
    '鎖定帳號'
  );
  
  if (result.isConfirmed) {
    try {
      showLoading('正在鎖定帳號...');
      const response = await userManageApi.lockUser(userId);
      closeLoading();
      
      if (response.success) {
        showToast('用戶已鎖定', 'success');
        
        loadingDetail.value = true;
        const detailResponse = await userManageApi.getUserDetails(userId);
        
        if (detailResponse.success) {
          userDetail.value = detailResponse.data;
        }
        loadingDetail.value = false;
        
        fetchUsers();
      }
    } catch (error) {
      closeLoading();
      showError('鎖定用戶失敗: ' + error.message);
    }
  }
};

// 其他三個函數也一樣修改
// ✅ 解鎖用戶 - 使用 Toast 輕量提示
const handleUnlockUser = async (userId) => {
  const result = await showConfirm('確定要解鎖此用戶嗎?', '解鎖帳號');
  
  if (result.isConfirmed) {
    try {
      const response = await userManageApi.unlockUser(userId);
      
      if (response.success) {
        showToast('用戶已解鎖', 'success');
        
        loadingDetail.value = true;
        const detailResponse = await userManageApi.getUserDetails(userId);
        
        if (detailResponse.success) {
          userDetail.value = detailResponse.data;
        }
        loadingDetail.value = false;
        
        fetchUsers();
      }
    } catch (error) {
      showError('解鎖用戶失敗: ' + error.message);
    }
  }
};

// const handleDisableUser = async (userId) => {
//   if (!confirm('確定要停用此用戶嗎？')) return;
  
//   try {
//     if (userDetail.value) {
//       userDetail.value.enabled = false;
//     }
    
//     const response = await userManageApi.disableUser(userId);
//     if (response.success) {
//       alert('用戶已停用');
//       fetchUsers();
//     }
//   } catch (error) {
//     if (userDetail.value) {
//       userDetail.value.enabled = true;
//     }
//     console.error('停用用戶失敗:', error);
//     alert('停用用戶失敗: ' + (error.message || error));
//   }
// };

// const handleEnableUser = async (userId) => {
//   if (!confirm('確定要啟用此用戶嗎？')) return;
  
//   try {
//     if (userDetail.value) {
//       userDetail.value.enabled = true;
//     }
    
//     const response = await userManageApi.enableUser(userId);
//     if (response.success) {
//       alert('用戶已啟用');
//       fetchUsers();
//     }
//   } catch (error) {
//     if (userDetail.value) {
//       userDetail.value.enabled = false;
//     }
//     console.error('啟用用戶失敗:', error);
//     alert('啟用用戶失敗: ' + (error.message || error));
//   }
// };



const loading = ref(false);
const loadingDetail = ref(false); // ✅ 添加這行
const users = ref([]);
const roles = ref([]);
const selectedUsers = ref([]);
const selectedUser = ref(null);
const userDetail = ref(null); // ✅ 添加這行
const selectedRoleIds = ref([]);
const newPassword = ref('');

// 搜尋和篩選
const searchKeyword = ref('');
const filterRole = ref('');
const currentPage = ref(0);
const pageSize = ref(10);
const totalPages = ref(0);
const totalItems = ref(0);

// Modals
const assignRoleModal = ref(null);
const resetPasswordModal = ref(null);
const userDetailModal = ref(null); // ✅ 添加這行

const isAllSelected = computed(() => {
  return users.value.length > 0 && selectedUsers.value.length === users.value.length;
});

const displayPages = computed(() => {
  const pages = [];
  const start = Math.max(0, currentPage.value - 2);
  const end = Math.min(totalPages.value, currentPage.value + 3);
  
  for (let i = start; i < end; i++) {
    pages.push(i);
  }
  return pages;
});

const getRoleBadgeClass = (roleName) => {
  const classes = {
    'SUPER_ADMIN': 'bg-danger',
    'ADMIN': 'bg-warning text-dark',
    'USER': 'bg-primary',
    'GUEST': 'bg-secondary'
  };
  return classes[roleName] || 'bg-info';
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-TW');
};

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedUsers.value = [];
  } else {
    selectedUsers.value = users.value.map(u => u.userId);
  }
};

const fetchUsers = async () => {
  loading.value = true;
  try {
    let response;
    
    if (filterRole.value) {
      response = await userManageApi.getUsersByRole(filterRole.value, {
        page: currentPage.value,
        size: pageSize.value
      });
    } else if (searchKeyword.value) {
      response = await userManageApi.searchUsers(searchKeyword.value, {
        page: currentPage.value,
        size: pageSize.value
      });
    } else {
      response = await userManageApi.getAllUsers({
        page: currentPage.value,
        size: pageSize.value
      });
    }
    
    if (response.success) {
      users.value = response.data.users;
      currentPage.value = response.data.currentPage;
      totalPages.value = response.data.totalPages;
      totalItems.value = response.data.totalItems;
    }
  } catch (error) {
    console.error('獲取用戶列表失敗:', error);
    alert('獲取用戶列表失敗');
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
  } catch (error) {
    console.error('獲取角色列表失敗:', error);
  }
};

const handleSearch = () => {
  currentPage.value = 0;
  fetchUsers();
};

const changePage = (page) => {
  if (page >= 0 && page < totalPages.value) {
    currentPage.value = page;
    fetchUsers();
  }
};
// ✅✅✅ 【新增】切換帳號鎖定狀態的處理函數 (用於主表格)
const handleToggleLock = async (user) => {
    // 判斷當前是鎖定 (true) 還是解鎖 (false) 操作
    const isLocking = !user.locked;
    const actionText = isLocking ? '鎖定' : '解鎖';
    
    // 根據操作選擇對應的 API 函數 (使用您現有的 userManageApi 裡的 lockUser/unlockUser)
    const apiCall = isLocking ? userManageApi.lockUser : userManageApi.unlockUser;

     // ⭐ 使用 SweetAlert 確認對話框
  const result = await showConfirm(
    `${actionText}後用戶${isLocking ? '將無法登入系統' : '將可以正常登入'}`,
    `確定要${actionText}用戶 ${user.userName} 嗎?`
  );
  
  if (result.isConfirmed) {
    try {
      showLoading(`正在${actionText}...`);  // ⭐ 顯示 Loading
      const response = await apiCall(user.userId);
      closeLoading();  // ⭐ 關閉 Loading
      
      if (response.success) {
        showToast(`帳號已成功${actionText}`, 'success');  // ⭐ 成功提示
        user.locked = isLocking;
        await fetchUsers();
        
        if (userDetail.value && userDetail.value.userId === user.userId) {
          userDetail.value.locked = isLocking;
        }
      } else {
        showError(`${actionText}失敗: ` + (response.message || '未知錯誤'));
      }
    } catch (error) {
      closeLoading();
      showError(`${actionText}失敗: ` + (error.message || '請檢查權限或後端連線'));
    }
  }
};

const showUserDetail = async (userId) => {
  loadingDetail.value = true;
  userDetail.value = null;
  userDetailModal.value?.show();
  
  try {
    const response = await userManageApi.getUserDetails(userId);
        // ✅✅✅ 檢查後端返回的數據
    console.log('=== 後端返回的用戶詳情 ===');
    console.log('完整響應:', response);
    console.log('response.data:', response.data);
    console.log('locked 值:', response.data.locked);
    console.log('enabled 值:', response.data.enabled);
    console.log('locked 類型:', typeof response.data.locked);
    console.log('enabled 類型:', typeof response.data.enabled);
    console.log('========================');
    
    if (response.success) {
      userDetail.value = response.data;
      
    }
  } catch (error) {
    console.error('獲取用戶詳情失敗:', error);
    alert('獲取用戶詳情失敗');
    userDetailModal.value?.hide();
  } finally {
    loadingDetail.value = false;
  }
};
// ✅ 新增：複製到剪貼板
const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    alert('已複製到剪貼板');
  } catch (error) {
    console.error('複製失敗:', error);
    alert('複製失敗');
  }
};

// ✅ 新增：從詳情 Modal 切換到重設密碼 Modal
const switchToResetPassword = () => {
  selectedUser.value = userDetail.value;
  newPassword.value = '';
  userDetailModal.value?.hide();
  
  setTimeout(() => {
    resetPasswordModal.value?.show();
  }, 300);
};

// ✅ 新增：從詳情 Modal 切換到分配角色 Modal
const switchToAssignRole = () => {
  selectedUser.value = userDetail.value;
  
  // ✅ 關鍵：只預選「可分配」且「用戶已有」的角色
  selectedRoleIds.value = (userDetail.value.roles || [])
    .map(r => r.roleId)
    .filter(roleId => {
      const role = roles.value.find(r => r.roleId === roleId);
      return role && isRoleAssignable(role);
    });
  
  console.log('切換時可分配的角色ID:', selectedRoleIds.value); // ✅ 調試用
  userDetailModal.value?.hide();
  
  setTimeout(() => {
    assignRoleModal.value?.show();
  }, 300);
};

// ✅✅✅ 修正：過濾只能分配的角色
const showAssignRoleModal = (user) => {
  selectedUser.value = user;
  
  // ✅ 關鍵：只預選「可分配」且「用戶已有」的角色
  selectedRoleIds.value = (user.roles || [])
    .map(r => r.roleId)
    .filter(roleId => {
      // 找到這個角色
      const role = roles.value.find(r => r.roleId === roleId);
      // 只有當角色存在且可分配時，才預選
      return role && isRoleAssignable(role);
    });
  
  console.log('可分配的角色ID:', selectedRoleIds.value); // ✅ 調試用
  assignRoleModal.value?.show();
};

// ✅ 分配角色 - 使用漂亮的彈窗
const handleAssignRole = async () => {
  try {
    showLoading('正在分配角色...');
    
    const validRoleIds = selectedRoleIds.value.filter(roleId => {
      const role = roles.value.find(r => r.roleId === roleId);
      return role && isRoleAssignable(role);
    });
    
    const response = await userManageApi.assignRoles({
      userId: selectedUser.value.userId,
      roleIds: validRoleIds
    });
    
    closeLoading();
    
    if (response.success) {
      await showSuccess('角色分配成功');
      assignRoleModal.value?.hide();
      fetchUsers();
    }
  } catch (error) {
    closeLoading();
    showError('分配角色失敗: ' + error.message);
  }
};
// ✅ 確保有這個函數
const showResetPasswordModal = (user) => {
  selectedUser.value = user;
  newPassword.value = '';
  resetPasswordModal.value?.show();
};

// ✅ 重設密碼 - 使用漂亮的彈窗
const handleResetPassword = async () => {
  if (!newPassword.value || newPassword.value.length < 6) {
    showError('密碼至少需要6個字元');
    return;
  }
  
  const result = await showConfirm(
    `確定要重設 ${selectedUser.value.userName} 的密碼嗎?`,
    '重設密碼'
  );
  
  if (result.isConfirmed) {
    try {
      showLoading('正在重設密碼...');
      
      const response = await userManageApi.resetPassword(
        selectedUser.value.userId,
        newPassword.value
      );
      
      closeLoading();
      
      if (response.success) {
        await showSuccess('密碼重設成功');
        resetPasswordModal.value?.hide();
        newPassword.value = '';
      }
    } catch (error) {
      closeLoading();
      showError('重設密碼失敗: ' + error.message);
    }
  }
};


// ✅ 刪除用戶 - 使用漂亮的彈窗
const handleDelete = async (userId) => {
  const result = await showDeleteConfirm('刪除後將無法恢復該用戶的所有資料!');
  
  if (result.isConfirmed) {
    try {
      showLoading('正在刪除用戶...');
      const response = await userManageApi.deleteUser(userId);
      closeLoading();
      
      if (response.success) {
        await showSuccess('用戶已成功刪除');
        fetchUsers();
      }
    } catch (error) {
      closeLoading();
      showError('刪除用戶失敗: ' + error.message);
    }
  }
};

// ✅ 批量刪除 - 使用漂亮的彈窗
const handleBatchDelete = async () => {
  const result = await showDeleteConfirm(
    `您即將刪除 ${selectedUsers.value.length} 個用戶，此操作無法復原!`
  );
  
  if (result.isConfirmed) {
    try {
      showLoading('正在批量刪除...');
      const response = await userManageApi.batchDeleteUsers(selectedUsers.value);
      closeLoading();
      
      if (response.success) {
        await showSuccess('批量刪除成功');
        selectedUsers.value = [];
        fetchUsers();
      }
    } catch (error) {
      closeLoading();
      showError('批量刪除失敗: ' + error.message);
    }
  }
};

onMounted(() => {
  fetchUsers();
  fetchRoles();
  
  // 初始化 Bootstrap Modals
// ✅ 改成
assignRoleModal.value = new Modal(document.getElementById('assignRoleModal'));
resetPasswordModal.value = new Modal(document.getElementById('resetPasswordModal'));
  userDetailModal.value = new Modal(document.getElementById('userDetailModal')); // ✅ 添加這行

});
</script>

<style scoped>
/* 🎨 背景漸層優化 */
.bg-gradient-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 🎨 用戶頭像區域 */
.user-header-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  text-align: center;
  border-radius: 0;
  position: relative;
}

.avatar-wrapper {
  margin-bottom: 1rem;
}

.avatar-circle {
  width: 100px;
  height: 100px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border: 4px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.avatar-circle i {
  font-size: 3rem;
  color: white;
}

.user-name {
  color: white;
  font-weight: 700;
  margin-bottom: 0.5rem;
  font-size: 1.75rem;
}

.user-account {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  margin-bottom: 1rem;
}

.status-badges {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.status-badge {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 50px;
}

.badge-active {
  background: rgba(40, 167, 69, 0.9) !important;
  color: white;
}

.badge-locked {
  background: rgba(220, 53, 69, 0.9) !important;
  color: white;
}

/* 🎨 詳情內容滾動區域 */
.user-detail {
  max-height: 65vh;
  overflow-y: auto;
}

.user-detail::-webkit-scrollbar {
  width: 6px;
}

.user-detail::-webkit-scrollbar-track {
  background: #f1f3f5;
}

.user-detail::-webkit-scrollbar-thumb {
  background: #dee2e6;
  border-radius: 10px;
}

.user-detail::-webkit-scrollbar-thumb:hover {
  background: #adb5bd;
}

/* 🎨 區段樣式 */
.info-section {
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #495057;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e9ecef;
  display: flex;
  align-items: center;
}

.sub-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.75rem;
  display: block;
}

/* 🎨 資訊卡片網格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
  border: 1px solid #e9ecef;
  transition: all 0.3s;
}

.info-card:hover {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.info-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.info-icon i {
  font-size: 1.25rem;
}

.bg-primary-soft {
  background: rgba(13, 110, 253, 0.1);
}

.bg-success-soft {
  background: rgba(25, 135, 84, 0.1);
}

.bg-info-soft {
  background: rgba(13, 202, 240, 0.1);
}

.bg-warning-soft {
  background: rgba(255, 193, 7, 0.1);
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-content label {
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
  margin-bottom: 0.25rem;
  display: block;
}

.info-content p {
  font-size: 0.95rem;
  font-weight: 600;
  color: #212529;
  margin: 0;
}

.copy-btn {
  padding: 0.25rem 0.5rem;
  border: 1px solid #dee2e6;
}

.copy-btn:hover {
  background: #e9ecef;
}

/* 🎨 角色列表 */
.roles-container,
.permissions-container {
  margin-bottom: 1.5rem;
}

.roles-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.role-badge {
  padding: 0.6rem 1.2rem;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
}

/* 🎨 權限網格 */
.permissions-grid-new {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.permission-tag {
  padding: 0.4rem 0.8rem;
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  color: #495057;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s;
}

.permission-tag:hover {
  background: #e9ecef;
  border-color: #adb5bd;
  transform: translateY(-1px);
}

/* 🎨 時間網格 */
.time-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.time-card {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

.time-icon {
  font-size: 1.5rem;
  margin-right: 1rem;
  opacity: 0.8;
}

.time-card label {
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
  margin-bottom: 0.25rem;
  display: block;
}

.time-card p {
  font-size: 0.9rem;
  font-weight: 600;
  color: #212529;
  margin: 0;
}

.ip-code {
  background: white;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  color: #495057;
  border: 1px solid #dee2e6;
}

/* 🎨 控制按鈕區域 */
.control-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.control-btn {
  flex: 1;
  padding: 0.875rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-lock {
  background: #dc3545;
  color: white;
}

.btn-lock:hover {
  background: #bb2d3b;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}

.btn-unlock {
  background: #198754;
  color: white;
}

.btn-unlock:hover {
  background: #157347;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(25, 135, 84, 0.3);
}

/* 🎨 警告提示 */
.alert-warning-custom {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 10px;
  padding: 1rem;
  display: flex;
  align-items: flex-start;
  color: #856404;
}

.alert-warning-custom i {
  font-size: 1.25rem;
  margin-top: 0.125rem;
}

.alert-warning-custom strong {
  display: block;
  margin-bottom: 0.25rem;
}

.alert-warning-custom p {
  font-size: 0.875rem;
}

/* 🎨 響應式設計 */
@media (max-width: 768px) {
  .info-grid,
  .time-grid {
    grid-template-columns: 1fr;
  }
  
  .control-actions {
    flex-direction: column;
  }
}
</style>