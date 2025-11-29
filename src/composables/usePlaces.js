// src/composables/usePlaces.js
// 🔥 修改版：只取得啟用的景點

import { ref } from 'vue';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/places';

export function usePlaces() {
  const allPlaces = ref([]);
  const loading = ref(false);
  const connectionError = ref(null);

  /**
   * 🔥 取得所有啟用的景點（前端用）
   */
  const fetchPlaces = async () => {
    loading.value = true;
    connectionError.value = null;
    
    try {
      console.log('📡 正在載入啟用的景點...');
      
      // 🔥 使用 /active 端點
      const response = await axios.get(`${API_BASE_URL}/active`);
      
      allPlaces.value = response.data;
      console.log(`✅ 成功載入 ${allPlaces.value.length} 個啟用景點`);
      
    } catch (error) {
      console.error('❌ 載入景點失敗:', error);
      
      if (error.code === 'ERR_NETWORK') {
        connectionError.value = '無法連線到後端伺服器 (http://localhost:8080)';
      } else {
        connectionError.value = error.message;
      }
      
      allPlaces.value = [];
    } finally {
      loading.value = false;
    }
  };

  /**
   * 取得景點照片 URL
   */
  const getPlaceImage = (place) => {
    // 優先使用本地照片
    if (place.photo) {
      return `${API_BASE_URL}/photo/${place.photo}`;
    }
    
    // 其次使用 Google photo_reference
    if (place.photoReference) {
      return `${API_BASE_URL}/photo/${place.photoReference}`;
    }
    
    // 沒有照片時返回佔位圖
    return '/placeholder.jpg';
  };

  /**
   * 重試連線
   */
  const retryConnection = () => {
    console.log('🔄 重試連線...');
    fetchPlaces();
  };

  return {
    allPlaces,
    loading,
    connectionError,
    fetchPlaces,                    // 取得所有啟用景點
    getPlaceImage,
    retryConnection
  };
}