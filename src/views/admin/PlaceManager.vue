<template>
  
    <div class="admin-content">
      <!-- 頁面標題和統計 -->
      <div class="page-header">
        <div class="header-title">
          <h1>📍 景點列表</h1>
          <span class="total-count">共 {{ filteredPlaces.length }} 筆</span>
        </div>
      </div>

      <!-- 🔥 篩選器區域 -->
      <div class="filter-section">
        <div class="filter-grid">
          <div class="filter-item">
            <label>景點名稱</label>
            <input 
              type="text" 
              v-model="filters.nameQuery" 
              class="filter-input"
              placeholder="輸入景點名稱"
            >
          </div>
          <!-- 分類篩選 -->
          <div class="filter-item">
            <label>分類</label>
            <select v-model="filters.category" class="filter-select">
              <option value="">全部分類</option>
              <option value="景點">景點</option>
              <option value="美食">美食</option>
              <option value="住宿">住宿</option>
            </select>
          </div>

          <!-- 狀態篩選 -->
          <div class="filter-item">
            <label>狀態</label>
            <select v-model="filters.status" class="filter-select">
              <option value="">全部狀態</option>
              <option value="active">啟用</option>
              <option value="inactive">停用</option>
            </select>
          </div>

          <!-- 縣市篩選 -->
          <div class="filter-item">
            <label>縣市</label>
            <select v-model="filters.cityId" @change="onCityChange" class="filter-select">
              <option value="">全部縣市</option>
              <option v-for="city in cities" :key="city.cityId" :value="city.cityId">
                {{ city.cityName }}
              </option>
            </select>
          </div>

          <!-- 日期篩選 -->
          <div class="filter-item">
            <label>更新日期</label>
            <input 
              type="date" 
              v-model="filters.startDate" 
              class="filter-input"
              placeholder="開始日期"
            >
          </div>

          <div class="filter-item">
            <label>&nbsp;</label>
            <input 
              type="date" 
              v-model="filters.endDate" 
              class="filter-input"
              placeholder="結束日期"
            >
          </div>
        </div>

        <!-- 篩選按鈕 -->
        <div class="filter-actions">
          <button @click="applyFilters" class="btn-apply">
            🔍 套用篩選
          </button>
          <button @click="resetFilters" class="btn-reset">
            🔄 重置
          </button>
        </div>
      </div>

      <!-- 🔥 景點列表表格 -->
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th width="80">ID</th>
              <th width="220">景點名稱</th>
              <th width="140">分類</th>
              <th width="140">狀態</th>
              <th width="160">縣市</th>
              <th width="180">更新日期</th>
              <th width="120">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="loading-cell">
                <div class="spinner"></div>
                載入中...
              </td>
            </tr>
            <tr v-else-if="filteredPlaces.length === 0">
              <td colspan="7" class="empty-cell">
                📭 查無資料
              </td>
            </tr>
            <tr v-else v-for="place in paginatedPlaces" :key="place.placeId" class="data-row">
              <td>{{ place.placeId }}</td>
              <td class="place-name">
                <div class="name-cell">
                  <img 
                    v-if="place.photoReference" 
                    :src="getPlaceImage(place)"
                    class="place-thumb"
                  >
                  <span>{{ place.placeName }}</span>
                </div>
              </td>
              <td>
                <span class="category-badge" :class="getCategoryClass(place.placeType)">
                  {{ getCategoryName(place.placeType) }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="place.status || 'active'">
                  {{ place.status === 'inactive' ? '停用' : '啟用' }}
                </span>
              </td>
              <td class="location-cell">
                <div class="location-info">
                  <span class="city">{{ getCityName(place.city) }}</span>
                </div>
              </td>
              <td class="date-cell">{{ formatDate(place.updatedAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button @click="editPlace(place)" class="btn-icon btn-edit" title="編輯">
                    ✏️
                  </button>
                  <button @click="deletePlace(place)" class="btn-icon btn-delete" title="刪除">
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- 分頁 -->
        <div class="pagination" v-if="totalPages > 1">
          <button 
            @click="currentPage--" 
            :disabled="currentPage === 1"
            class="page-btn"
          >
            ◀
          </button>
          <span class="page-info">
            第 {{ currentPage }} / {{ totalPages }} 頁
          </span>
          <button 
            @click="currentPage++" 
            :disabled="currentPage === totalPages"
            class="page-btn"
          >
            ▶
          </button>
          <select v-model="pageSize" class="page-size-select">
            <option :value="10">10 筆/頁</option>
            <option :value="20">20 筆/頁</option>
            <option :value="50">50 筆/頁</option>
            <option :value="100">100 筆/頁</option>
          </select>
        </div>
      </div>
    </div>
    <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
        <div class="modal-content-edit">
            <div class="modal-header-edit">
                <h3>編輯景點：{{ placeToEdit.placeName }}</h3>
            </div>
            <div class="modal-body-edit" v-if="placeToEdit">
                <div class="form-group">
                    <label>景點名稱</label>
                    <input type="text" v-model="placeToEdit.placeName" class="form-input">
                </div>
                <div class="form-group">
                    <label>地址</label>
                    <input type="text" v-model="placeToEdit.address" class="form-input">
                </div>
                <div class="form-group">
                    <label>狀態</label>
                    <select v-model="placeToEdit.status" class="form-select">
                        <option value="active">啟用</option>
                        <option value="inactive">停用</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>更新日期 (僅顯示)</label>
                    <input type="text" :value="formatDate(placeToEdit.updatedAt)" class="form-input" disabled>
                </div>
            </div>
            <div class="modal-footer-edit">
                <button @click="closeEditModal" class="btn-secondary">取消</button>
                <button @click="savePlace" class="btn-primary">儲存變更</button>
            </div>
        </div>
    </div> 

</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import AdminLayout from '../../components/layout/AdminLayout.vue';
import { useAdminPlaces } from '@/composables/useAdminPlaces';
import { useCities } from '@/composables/useCities';
import { CATEGORY_MAPPING } from '@/config/constants';
import { updatePlaceAPI, deletePlaceAPI } from '@/api/placeService';
import Swal from 'sweetalert2'; // 如需使用 SweetAlert2，請取消註解

// 🔥 使用後台專用的 composable
const { 
  allPlaces, 
  loading, 
  fetchPlaces, 
  getPlaceImage, 
} = useAdminPlaces();

const { cities, fetchCities, getCityName } = useCities();

// 篩選條件
const filters = ref({
  nameQuery: '',
  category: '',
  status: '',
  cityId: '',
  startDate: '',
  endDate: ''
});

const appliedFilters = ref({});

// 分頁
const currentPage = ref(1);
const pageSize = ref(20);

// ✨ 編輯 Modal 狀態
const showEditModal = ref(false);
const placeToEdit = ref(null);

// 套用篩選
const applyFilters = () => {
  appliedFilters.value = { ...filters.value };
  currentPage.value = 1;
};

// 重置篩選
const resetFilters = () => {
  filters.value = {
    nameQuery: '',
    category: '',
    status: '',
    cityId: '',
    startDate: '',
    endDate: ''
  };
  appliedFilters.value = {};
  currentPage.value = 1;
};

// 篩選後的景點
const filteredPlaces = computed(() => {
  let result = allPlaces.value;
  const applied = appliedFilters.value;

  // ✨ 景點名稱篩選 (模糊查詢)
  if (applied.nameQuery) {
    const query = applied.nameQuery.toLowerCase();
    result = result.filter(place => 
      place.placeName.toLowerCase().includes(query)
    );
  }

  // 分類篩選
  if (appliedFilters.value.category) {
    const categoryTypes = CATEGORY_MAPPING[appliedFilters.value.category] || [];
    result = result.filter(place => categoryTypes.includes(place.placeType));
  }

  // 狀態篩選
  if (appliedFilters.value.status) {
    result = result.filter(place => 
      (place.status || 'active') === appliedFilters.value.status
    );
  }

  // 縣市篩選
  if (appliedFilters.value.cityId) {
    result = result.filter(place => place.city == appliedFilters.value.cityId);
  }

  // 日期篩選
  if (appliedFilters.value.startDate) {
    const startDate = new Date(appliedFilters.value.startDate);
    result = result.filter(place => {
      const updateDate = new Date(place.updatedAt);
      return updateDate >= startDate;
    });
  }

  if (appliedFilters.value.endDate) {
    const endDate = new Date(appliedFilters.value.endDate);
    endDate.setHours(23, 59, 59, 999);
    result = result.filter(place => {
      const updateDate = new Date(place.updatedAt);
      return updateDate <= endDate;
    });
  }

  return result;
});

// 分頁後的景點
const paginatedPlaces = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredPlaces.value.slice(start, end);
});

// 總頁數
const totalPages = computed(() => {
  return Math.ceil(filteredPlaces.value.length / pageSize.value);
});

// 取得分類名稱
const getCategoryName = (placeType) => {
  for (const [category, types] of Object.entries(CATEGORY_MAPPING)) {
    if (types.includes(placeType)) {
      return category;
    }
  }
  return '其他';
};

// 取得分類樣式
const getCategoryClass = (placeType) => {
  const category = getCategoryName(placeType);
  return {
    '景點': 'attraction',
    '美食': 'food',
    '住宿': 'accommodation'
  }[category] || 'other';
};

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    
    // 檢查日期是否有效
    if (isNaN(date.getTime())) {
      return '-';
    }
    
    return date.toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return '-';
  }
};

// 編輯景點 開啟Modal
const editPlace = (place) => {
  placeToEdit.value = { ...place }; // 複製物件以避免直接修改列表
  showEditModal.value = true;
  console.log('編輯景點:', place);
  // TODO: 開啟編輯 Modal
};

// ✨ 關閉編輯 Modal
const closeEditModal = () => {
    showEditModal.value = false;
    placeToEdit.value = null;
};

const savePlace = async () => {
  try {
    loading.value = true;
    
    // 🔥 改用 placeToEdit（不是 editingPlace）
    if (placeToEdit.value.placeId) {
      // 更新景點
      const response = await updatePlaceAPI(
        placeToEdit.value.placeId,   // 🔥 改這裡
        placeToEdit.value            // 🔥 改這裡
      );
      console.log('✅ 更新成功:', response.data);
    } else {
      // 新增景點（如果需要）
      const response = await createPlaceAPI(placeToEdit.value);  // 🔥 改這裡
      console.log('✅ 新增成功:', response.data);
    }
    
    // 重新載入景點列表
    await fetchPlaces();  // 🔥 用 fetchPlaces，不是 loadPlaces
    
    // 關閉編輯對話框
    closeEditModal();  // 🔥 用 closeEditModal，不是 closeEditDialog
    
    // 顯示成功訊息
    Swal.fire({
      title: '成功',
      text: '景點已更新',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
    
  } catch (error) {
    console.error('❌ 更新景點失敗:', error);
    
    Swal.fire({
      title: '錯誤',
      text: error.response?.data?.message || '更新失敗',
      icon: 'error'
    });
  } finally {
    loading.value = false;
  }
};

// 刪除景點
const deletePlace = async (place) => {
  
  const result = await Swal.fire({
      title: `確定要刪除「${place.placeName}」嗎？`,
      text: "此操作無法復原！",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3b82f6',
      confirmButtonText: '是的，刪除！',
      cancelButtonText: '取消'
  });

  if (!result.isConfirmed) return;
  
  // 暫時使用原生 confirm
 // if (!confirm(`確定要刪除「${place.placeName}」嗎？ (SweetAlert 預留位)`)) return;

  try {
    await deletePlaceAPI(place.placeId);
    Swal.fire({
      title:'成功', 
      text:'景點已成功刪除', 
      icon:'success',
      timer:2000,
      showConfirmButton: false});
    fetchPlaces();
  } catch (error) {
    console.error('刪除景點失敗:', error);
    Swal.fire('錯誤', '刪除失敗：' + (error.message || '未知錯誤'), 'error');
  }
};

watch(pageSize, () => {
    currentPage.value = 1;
});

onMounted(() => {
  fetchCities();
  fetchPlaces();
});
</script>

<style scoped>
.admin-content {

}

/* 頁面標題 */
.page-header {
  margin-bottom: 20px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title h1 {
  color: #e0e0e0;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.total-count {
  color: #999;
  font-size: 0.9rem;
  padding: 4px 12px;
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 6px;
}

/* 🔥 篩選器區域 */
.filter-section {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  width: 100%;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.filter-item label {
  display: block;
  color: #999;
  font-size: 0.8rem;
  margin-bottom: 6px;
  font-weight: 500;
}

.filter-select,
.filter-input,
.from-input,
.from-select {
  width: 100%;
  padding: 8px 12px;
  background: #0a0a0a;
  border: 1px solid #2a2a2a;
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 0.85rem;
}

.filter-select:focus,
.filter-input:focus,
.from-input:focus,
.from-select:focus {
  outline: none;
  border-color: #3b82f6;
}

.filter-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.filter-actions {
  display: flex;
  gap: 12px;
}

.btn-apply,
.btn-reset {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-apply {
  background: #3b82f6;
  color: white;
}

.btn-apply:hover {
  background: #2563eb;
}

.btn-reset {
  background: #2a2a2a;
  color: #999;
}

.btn-reset:hover {
  background: #333;
  color: #fff;
}

/* 🔥 表格 */
.table-container {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  overflow: hidden;
  width: 100%;
  overflow: auto;
}

.data-table {
  width: 100%;
  min-width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
  table-layout: auto;
}

.data-table thead {
  background: #141414;
}

.data-table th {
  padding: 12px 16px;
  text-align: left;
  color: #999;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  border-bottom: 1px solid #2a2a2a;
  white-space: nowrap;
}

.data-table td {
  padding: 12px 16px;
  color: #e0e0e0;
  border-bottom: 1px solid #2a2a2a;
}

.data-row:hover {
  background: #1f1f1f;
}

.loading-cell,
.empty-cell {
  text-align: center;
  padding: 40px !important;
  color: #666;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #2a2a2a;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 景點名稱欄位 */
.name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.place-thumb {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #2a2a2a;
}

.place-name {
  font-weight: 500;
}

/* 分類標籤 */
.category-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.category-badge.attraction {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.category-badge.food {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
}

.category-badge.accommodation {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

/* 狀態標籤 */
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.active {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.status-badge.inactive {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

/* 地點資訊 */
.location-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.location-info .city {
  color: #e0e0e0;
  font-weight: 500;
}

.location-info .district {
  color: #999;
  font-size: 0.8rem;
}

.date-cell {
  color: #999;
  font-size: 0.8rem;
}

/* 操作按鈕 */
.action-buttons {
  display: flex;
  gap: 6px;
}

.btn-icon {
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid #2a2a2a;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:hover {
  transform: translateY(-1px);
}

.btn-edit {
  border-color: #3b82f6;
}

.btn-edit:hover {
  background: rgba(59, 130, 246, 0.15);
}

.btn-delete {
  border-color: #ef4444;
}

.btn-delete:hover {
  background: rgba(239, 68, 68, 0.15);
}

/* 分頁 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #2a2a2a;
}

.page-btn {
  width: 32px;
  height: 32px;
  background: #2a2a2a;
  border: none;
  border-radius: 6px;
  color: #e0e0e0;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #3b82f6;
}

.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-info {
  color: #999;
  font-size: 0.85rem;
}

.page-size-select {
  padding: 6px 12px;
  background: #2a2a2a;
  border: 1px solid #333;
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 0.8rem;
  cursor: pointer;
}

@media (max-width: 1200px) {
  .filter-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content-edit {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  width: 600px;
  max-width: 90%;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.7);
  animation: modalSlideDown 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header-edit {
  padding: 20px;
  border-bottom: 1px solid #2a2a2a;
  background: #212121; /* header 稍微深一點 */
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

.modal-header-edit h3 {
    margin: 0;
    color: #e0e0e0;
    font-size: 1.3rem;
    font-weight: 700;
}

.close-btn-edit {
  font-size: 2rem;
  color: #666;
}

.close-btn-edit:hover {
    color: #ef4444;
}

.modal-body-edit {
    padding: 20px;
    
}

.form-group label {
   color: #bbb; /* 標籤顏色調整 */
    font-size: 0.9rem;
    font-weight: 600;
}

.modal-footer-edit {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 15px 20px;
    border-top: 1px solid #2a2a2a;
}

.btn-primary {
    padding: 8px 20px;
    border: none;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    background: #3b82f6;
    color: white;
}
.btn-primary:hover {
    background: #2563eb;
}

.btn-secondary {
    padding: 8px 20px;
    border: 1px solid #666;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    background: transparent;
    color: #e0e0e0;
}
.btn-secondary:hover {
    background: #2a2a2a;
}

.form-input,
.form-select {
    width: 100%;
    padding: 10px 12px;
    background: #0a0a0a;
    border: 1px solid #333;
    border-radius: 6px;
    color: #e0e0e0;
    font-size: 0.9rem;
}

.form-input:focus,
.form-select:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
}

/* Modal Footer */
.modal-footer-edit {
    padding: 15px 20px;
    border-top: 1px solid #2a2a2a;
    background: #212121;
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
}

/* SweetAlert2 客製化樣式 (使其符合深色主題) */
.swal-custom-popup {
    background: #1a1a1a !important;
    color: #e0e0e0 !important;
    border: 1px solid #333 !important;
}

.swal-custom-confirm-button {
    background-color: #3b82f6 !important;
    border: none !important;
    font-weight: bold !important;
}
</style>