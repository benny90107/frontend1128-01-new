// composables/useFavorites.js
import { ref, computed } from 'vue';
import favoritesAPI from '@/api/favorites';
import { isAuthenticated } from '@/api/axios';

export function useFavorites() {
  // 狀態
  const userFavorites = ref([]);
  const placeFolders = ref([]);
  const loadingFavorites = ref(false);
  const currentUserId = ref(1);

  // 模態框狀態
  const showAddFolderModal = ref(false);
  const selectedPlaceToAdd = ref(null);

  // ==================== 1. 資料載入 ====================

  const fetchAllFavorites = async () => {
    if (!isAuthenticated()) {
      console.log('ℹ️ 未登入，跳過載入收藏資料');
      return;
    }

    loadingFavorites.value = true;

    try {
      console.log('📡 正在載入收藏資料...');
      const response = await favoritesAPI.getUserFavorites(currentUserId.value);
      
      console.log('📥 API 完整回應:', response.data);
      
      // ✅ 正確解析你的 API 資料結構
      if (response.data && typeof response.data === 'object') {
        // 你的 API 結構：{ placeFavorites: [...], itineraryFavorites: [...], ... }
        if (Array.isArray(response.data.placeFavorites)) {
          userFavorites.value = response.data.placeFavorites;
          console.log('✅ 從 placeFavorites 載入收藏');
        } else {
          console.warn('⚠️ placeFavorites 不是陣列，設為空陣列');
          userFavorites.value = [];
        }
      } else {
        console.warn('⚠️ response.data 格式不正確，設為空陣列');
        userFavorites.value = [];
      }
      
      console.log('✅ 收藏數量:', userFavorites.value.length);
      console.log('✅ userFavorites 內容:', userFavorites.value);
      
      // ✅ 提取資料夾列表
      if (userFavorites.value.length > 0) {
        // 根據你的資料結構調整（可能是 item.folderName 或其他屬性）
        const uniqueFolders = [...new Set(
          userFavorites.value
            .map(item => item.folderName || item.folder)
            .filter(folder => folder)
        )].map((name, index) => ({
          id: index + 1,
          name: name
        }));
        
        placeFolders.value = uniqueFolders;
        console.log('📁 資料夾列表:', placeFolders.value);
      } else {
        placeFolders.value = [];
      }
      
    } catch (err) {
      console.error('❌ 載入收藏資料失敗:', err);
      
      // 錯誤時設為空陣列
      userFavorites.value = [];
      placeFolders.value = [];
      
      if (err.isAuthError) {
        console.log('⚠️ Token 已過期或無效');
      }
    } finally {
      loadingFavorites.value = false;
    }
  };

  // ==================== 2. 模態框操作 ====================

  const openAddFolderModal = (placeId, placeInsertId) => {
    if (!isAuthenticated()) {
      alert('請先登入才能使用收藏功能');
      return;
    }

    if (placeFolders.value.length === 0) {
      fetchAllFavorites();
    }
    
    selectedPlaceToAdd.value = { placeId, placeInsertId };
    showAddFolderModal.value = true;
    
    console.log('📂 開啟資料夾模態框');
  };

  const closeAddFolderModal = () => {
    showAddFolderModal.value = false;
    selectedPlaceToAdd.value = null;
  };
  
  const addPlaceToFolder = async (targetFolderId, newFolderName = '') => {
    if (!selectedPlaceToAdd.value) {
      return { success: false, message: '請選擇景點' };
    }

    if (!isAuthenticated()) {
      alert('請先登入才能使用收藏功能');
      return { success: false, message: '未登入' };
    }

    try {
      await favoritesAPI.addPlaceToFolder(
        currentUserId.value,
        selectedPlaceToAdd.value.placeId,
        targetFolderId,
        newFolderName,
        selectedPlaceToAdd.value.placeInsertId
      );
      
      console.log('✅ 成功新增至資料夾');
      closeAddFolderModal();
      await fetchAllFavorites();
      
      return { success: true, message: '成功新增至資料夾！' };

    } catch (error) {
      console.error('❌ 新增景點至資料夾失敗', error);
      
      if (error.isAuthError) {
        return { success: false, message: '登入已過期，請重新登入' };
      }
      
      return { success: false, message: '新增失敗，請檢查網路' };
    }
  };

  // ==================== 3. 收藏切換 ====================
  
  /**
   * 檢查某個景點是否已收藏
   */
  const isFavorite = computed(() => (placeId) => {
    if (!Array.isArray(userFavorites.value)) {
      return false;
    }
    return userFavorites.value.some(item => item.placeId === placeId);
  });

  /**
   * 切換景點的收藏狀態
   */
  const toggleFavorite = async (place) => {
    if (!isAuthenticated()) {
      alert('請先登入才能使用收藏功能');
      return;
    }

    const placeId = place.placeId;
    console.log(`[useFavorites] 執行 toggleFavorite - 景點ID: ${placeId}`);
    
    if (isFavorite.value(placeId)) {
      // 已收藏 -> 移除
      const confirmRemove = confirm(`確定要取消收藏景點「${place.placeName}」嗎？`);
      
      if (confirmRemove) {
        try {
          await favoritesAPI.deleteFavorite(currentUserId.value, placeId);
          console.log('✅ 成功取消收藏');
          await fetchAllFavorites();
        } catch (error) {
          console.error('❌ 取消收藏失敗:', error);
          if (error.isAuthError) {
            alert('登入已過期，請重新登入');
          } else {
            alert('操作失敗，請稍後再試');
          }
        }
      }
      
    } else {
      // 未收藏 -> 開啟模態框
      console.log(`[useFavorites] 開啟收藏模態框`);
      openAddFolderModal(place.placeId, place.placeInsertId || null);
    }
  };

  return {
    // 狀態
    loadingFavorites,
    userFavorites,
    placeFolders,
    currentUserId,
    
    // 模態框狀態
    showAddFolderModal,
    selectedPlaceToAdd,
    
    // 方法
    fetchAllFavorites,
    openAddFolderModal,
    closeAddFolderModal,
    addPlaceToFolder,
    toggleFavorite,
    
    // 輔助
    isFavorite,
  };
}