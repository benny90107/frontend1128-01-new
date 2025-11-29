<template>
  <div id="app">
    <!-- 連線錯誤提示 -->
    <div v-if="connectionError" class="connection-error">
      ⚠️ 後端連線失敗:{{ connectionError }}
      <button @click="retryConnection">重試</button>
    </div>

    <!-- 側邊欄 -->
    <Sidebar />

    <!-- 主內容區 -->
    <main class="main-content">
      <!-- 頂部導航列 -->
      <TopNavbar
        :cities="cities"
        v-model:filterCity="filterCity"
        v-model:filterMainCategory="filterMainCategory"
        v-model:showMapMode="showMapMode"
        v-model:searchQuery="searchQuery"
        @confirm-search="handleSearchConfirm"
      />

      <!-- 列表模式 -->
      <div v-if="!showMapMode" class="content-area">
        <PlaceGrid
          :places="filteredPlaces"
          :loading="loading"
          :get-place-image="getPlaceImage"
          :get-city-name="getCityName"
          :is-favorite="isFavorite"
          @select-place="handlePlaceSelect" 
          @toggle-favorite="handleToggleFavorite"
          @add-to-itinerary="addToItinerary"
          
        />
      </div>

      <!-- 地圖模式 -->
      <div v-else class="map-mode-container">
        <!-- 地圖側邊欄 -->
        <MapSidebar
          :places="filteredPlaces"
          :selected-place-id="selectedMapPlaceId"
          :get-place-image="getPlaceImage"
          :get-city-name="getCityName"
          :is-favorite="isFavorite"
          @select-place="handleMapPlaceSelect"
          @toggle-favorite="toggleFavorite"
          @add-to-itinerary="addToItinerary"
          @hover-place="handleHoverPlace"
          @focus-place-on-map="handleFocusPlaceOnMap"
          @remove-highlight="handleRemoveHighlight"
        />

        <!-- 🔥 地圖組件 (取代 iframe) -->
        <MapView
          ref="mapViewRef"
          :places="filteredPlaces"
          :cities="cities"
          @place-click="handleMapPlaceSelect"
          @custom-place-added="handleCustomPlaceAdded"
        />
      </div>
    </main>

    <!-- 景點詳情 Modal -->
    <PlaceModal
      v-if="detailedPlace"  
      :place="detailedPlace"
      :is-loading="loadingDetails" 
      :detail-error="detailError"  
      :image-src="getPlaceImage(detailedPlace)"
      :is-favorite="isFavorite(detailedPlace.placeId)"
      @close="clearDetails" 
      @toggle-favorite="toggleFavorite(detailedPlace)"
      @add-to-itinerary="addToItinerary(detailedPlace)"
    />

    <AddPlaceToFolderModal
      :show="showAddFolderModal"
      :place-to-add="selectedPlaceToAdd"
      :available-folders="placeFolders"
      :current-user-id="currentUserId"
      @add-to-folder="addPlaceToFolder"
      @close="closeAddFolderModal"
      @success="handleFolderSuccess"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { usePlaces } from '@/composables/usePlaces';
import { useCities } from '@/composables/useCities';
import { useFavorites } from '@/composables/useFavorites';
import { CATEGORY_MAPPING,MAIN_CATEGORIES } from '@/config/constants';
import { usePlaceDetails } from '@/composables/usePlaceDetails';
import { isAuthenticated } from '@/api/axios'; // ✅ 新增：引入登入檢查函數

import Sidebar from '@/components/layout/Sidebar.vue';
import TopNavbar from '@/components/layout/TopNavbar.vue';
import PlaceModal from '@/components/PlaceModal.vue';
import PlaceGrid from '@/components/PlaceGrid.vue';
import MapSidebar from '@/components/MapSidebar.vue';
import MapView from '@/components/MapView.vue';
import AddPlaceToFolderModal from '@/components/AddPlaceToFolderModal/AddPlaceToFolderModal.vue';

// Composables
const { 
  allPlaces, 
  loading, 
  connectionError, 
  fetchPlaces, 
  getPlaceImage, 
  retryConnection 
} = usePlaces();

const { cities, fetchCities, getCityName } = useCities();

const { 
  toggleFavorite,
  fetchAllFavorites, 
  openAddFolderModal, 
  closeAddFolderModal, 
  addPlaceToFolder, 
  showAddFolderModal, 
  selectedPlaceToAdd, 
  placeFolders,
  isFavorite, 
  currentUserId 
} 
= useFavorites();

const {
  detailedPlace,
  loadingDetails,
  detailError,
  fetchDetails,
  clearDetails
} = usePlaceDetails();

// 本地狀態
const filterCity = ref(null);
const filterMainCategory = ref(null);
const searchQuery = ref('');
const confirmedSearchQuery = ref('');
const showMapMode = ref(false);
const selectedMapPlaceId = ref(null);
const mapViewRef = ref(null);


// 計算屬性
const filteredPlaces = computed(() => {
 
  let result = allPlaces.value;
  
  if (filterCity.value) {
    result = result.filter(place => place.city == filterCity.value);
  }

  if (filterMainCategory.value) {
    const subCategories = CATEGORY_MAPPING[filterMainCategory.value] || [];
    result = result.filter(place => subCategories.includes(place.placeType));
  }

  if (confirmedSearchQuery.value) {
    const query = confirmedSearchQuery.value.toLowerCase();
    result = result.filter(place => 
      place.placeName && place.placeName.toLowerCase().includes(query)
    );
  }

  return result;
});

// 方法
const addToItinerary = (place) => {
  // ✅ 檢查是否已登入
  if (!isAuthenticated()) {
    alert('請先登入才能使用行程功能');
    return;
  }
  
  console.log(`👉 準備將 ${place.placeName} 加入行程`);
  alert(`已將 "${place.placeName}" 加入您的行程清單 (模擬功能)`);
};

const handleToggleFavorite = (place) => {
    // ✅ 檢查是否已登入
    if (!isAuthenticated()) {
      alert('請先登入才能使用收藏功能');
      return;
    }
    
    console.log(`[Home.vue] 接收到 toggleFavorite 事件 - 景點ID: ${place.placeId}`);
    toggleFavorite(place);
};

const handleSearchConfirm = () => {
  confirmedSearchQuery.value = searchQuery.value;
  console.log('✅ 搜尋已確認:', confirmedSearchQuery.value);
};

const handleHoverPlace = (place, isHovering) => {
  console.log('hover:', place.placeName, isHovering);

  if (mapViewRef.value) {
    if (isHovering) {
      mapViewRef.value.showPlacePopup(place);
    } else {
      mapViewRef.value.hidePopup();
    }
  }
};

const handleFocusPlaceOnMap = (place) => {
  console.log('🎯 觸發地圖聚焦:', place.placeName);
  selectedMapPlaceId.value = place.placeId;
  
  if (mapViewRef.value) {
    mapViewRef.value.highlightMarker(place);
    mapViewRef.value.focusMarker(place);
  }
};

const handleRemoveHighlight = () => {
  if (mapViewRef.value) {
    mapViewRef.value.removeHighlight();
  }
};

const handleFolderSuccess = (result) => {
    alert(result.message);
}

const handlePlaceSelect = (place) => {
  fetchDetails(place.placeId, place);
};

const handleMapPlaceSelect = (place) => {
  console.log('🗺️ 點擊景點，打開 Modal:', place.placeName);
  fetchDetails(place.placeId, place);
};

const handleCustomPlaceAdded = (place) => {
  console.log('✅ 自訂景點已新增:', place);
};

// 監聽篩選條件變化
watch([filteredPlaces, showMapMode], ([newPlaces, isMapMode]) => {
  if (isMapMode && newPlaces.length > 0 && mapViewRef.value) {
    console.log('🔄 篩選條件變化,更新地圖');
    setTimeout(() => {
      mapViewRef.value.updateMarkers();
      mapViewRef.value.fitMapBounds();
    }, 100);
  }
});

// ✅ 修改：初始化
onMounted(async () => {
  console.log('🚀 應用啟動');
  
  // ✅ 這些是公開 API，不需要登入就能訪問
  await fetchCities();
  await fetchPlaces();
  
  // ✅ 只有在已登入時才載入收藏資料
  if (isAuthenticated()) {
    console.log('✅ 使用者已登入，載入收藏資料');
    try {
      await fetchAllFavorites();
    } catch (error) {
      console.error('❌ 載入收藏資料失敗:', error);
    }
  } else {
    console.log('ℹ️ 使用者未登入，跳過載入收藏資料');
  }
});
</script>

<style>
* { 
  margin: 0; 
  padding: 0; 
  box-sizing: border-box; 
}

#app {
  min-height: 100vh;
  background: #f8f9fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.connection-error {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #ff4444;
  color: white;
  padding: 1rem;
  text-align: center;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.connection-error button {
  padding: 0.5rem 1rem;
  background: white;
  color: #ff4444;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.main-content {
  margin-left: 80px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left 0.3s;
}

.content-area {
  flex: 1;
  width: 100%;
  padding: 20px;
}

.loading, .empty {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty .icon { 
  font-size: 4rem;
  display: block;
  margin-bottom: 1rem;
}

.map-mode-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 72px);
  overflow: hidden;
}

@media (max-width: 768px) {
  .main-content { 
    margin-left: 0;
  }
  
  .content-area {
    padding: 15px;
  }
  
  .map-mode-container {
    height: calc(100vh - 60px);
  }
}
</style>