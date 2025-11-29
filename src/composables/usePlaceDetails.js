// composables/usePlaceDetails.js
import { ref } from 'vue';

const detailsCache = new Map(); // 快取
const CACHE_DURATION = 5 * 60 * 1000; // 5 分鐘

export function usePlaceDetails() {
  const detailedPlace = ref(null);
  const loadingDetails = ref(false);
  const detailError = ref(null);

  const fetchDetails = async (placeId, basicPlace) => {
    // 🔍 正確的欄位名稱是 placeGoogleId
    const googlePlaceId = basicPlace.placeGoogleId;
    
    if (!googlePlaceId || googlePlaceId.trim() === '') {
      console.warn('⚠️ 此景點沒有 Google Place ID，只顯示基本資料');
      detailedPlace.value = { ...basicPlace };
      return;
    }

    // 檢查快取
    const cached = detailsCache.get(googlePlaceId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('✅ 使用快取的詳細資料');
      detailedPlace.value = cached.data;
      return;
    }

    loadingDetails.value = true;
    detailError.value = null;
    detailedPlace.value = { ...basicPlace };

    try {
      console.log('🔍 正在取得景點詳細資料...');
      console.log('  - 景點名稱:', basicPlace.placeName);
      console.log('  - Google Place ID:', googlePlaceId);
      
      // 使用 Google Place ID 呼叫 API
      const response = await fetch(
        `http://localhost:8080/api/places/google/${encodeURIComponent(googlePlaceId)}/details`
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API 錯誤 (${response.status}): ${errorText}`);
      }

      const detailData = await response.json();
      
      console.log('📦 收到的詳細資料:', detailData);
      
      detailedPlace.value = {
        ...basicPlace,
        ...detailData,
        placeId: basicPlace.placeId, // 保留資料庫 ID
        placeName: basicPlace.placeName, // 保留中文名稱
        placeGoogleId: googlePlaceId // 保留 Google Place ID
      };

      // 儲存到快取
      detailsCache.set(googlePlaceId, {
        data: detailedPlace.value,
        timestamp: Date.now()
      });

      console.log('✅ 景點詳細資料載入成功');
      
    } catch (error) {
      console.error('❌ 載入景點詳細資料失敗:', error);
      detailError.value = error.message;
      // 失敗時至少顯示基本資料
      detailedPlace.value = { ...basicPlace };
    } finally {
      loadingDetails.value = false;
    }
  };

  const clearDetails = () => {
    detailedPlace.value = null;
    loadingDetails.value = false;
    detailError.value = null;
  };

  return {
    detailedPlace,
    loadingDetails,
    detailError,
    fetchDetails,
    clearDetails
  };
}