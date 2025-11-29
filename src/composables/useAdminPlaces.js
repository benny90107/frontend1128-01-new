// src/composables/useAdminPlaces.js
// 🔥 後台專用：取得所有景點（包含停用）

import { ref } from 'vue';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/places';

export function useAdminPlaces() {
  const allPlaces = ref([]);
  const loading = ref(false);
  const connectionError = ref(null);

  /**
   * 🔥 後台用：取得所有景點（包含停用）
   */
  const fetchPlaces = async () => {
    loading.value = true;
    connectionError.value = null;
    
    try {
      console.log('📡 [後台] 正在載入所有景點...');
      
      // 🔥 使用一般端點（不加 /active）
      const response = await axios.get(`${API_BASE_URL}`);
      
      allPlaces.value = response.data;
      console.log(`✅ [後台] 成功載入 ${allPlaces.value.length} 個景點（包含停用）`);
      
    } catch (error) {
      console.error('❌ 載入景點失敗:', error);
      connectionError.value = error.message;
      allPlaces.value = [];
    } finally {
      loading.value = false;
    }
  };

  /**
   * 取得景點照片 URL
   */
  const getPlaceImage = (place) => {
    if (place.photo) {
      return `${API_BASE_URL}/photo/${place.photo}`;
    }
    if (place.photoReference) {
      return `${API_BASE_URL}/photo/${place.photoReference}`;
    }
    return '/placeholder.jpg';
  };

  return {
    allPlaces,
    loading,
    connectionError,
    fetchPlaces,
    getPlaceImage
  };
}