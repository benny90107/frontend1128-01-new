<template>
  <div class="place-card" @click="openModal">
    <div class="card-image-wrapper">
      <img :src="imageSrc" :alt="place.placeName" class="card-image" loading="lazy" />
    </div>

    <div class="card-content">
      <div class="card-header">
        <h3>{{ place.placeName }}</h3>
        <span v-if="place.rating" class="rating">⭐ {{ place.rating }}</span>
      </div>
      
      <p class="city-name">📍 {{ cityName }}</p>

    </div>

    <div class="card-footer-actions" @click="$emit('select', place)">
      <button 
        :class="['favorite-btn', { active: isFavorite }]" 
        @click.stop="handleFavoriteClick"
      >
        {{ isFavorite ? '❤️' : '🤍' }}
      </button>
    
      
      <div class="add-to-itinerary-group map-card-itinerary-group"> 
                    <button 
                      class="add-to-itinerary-main-btn"
                      @click.stop="addToItinerary(place)"
                      title="加入行程"
                    >
                      加入行程 <span class="arrow-down"></span>
                    </button>
                    <button 
                      class="add-to-itinerary-plus-btn"
                      @click.stop="addToItinerary(place)"
                      title="快速加入行程"
                    >
                      +
                    </button>
                  </div> 

    </div>
  </div>

  <PlaceModal 
    v-if="isModalOpen"
    :place="modalPlace"
    :is-loading="isLoadingDetails"
    :detail-error="detailError"
    :image-src="imageSrc"
    :is-favorite="isFavorite"
    @close="closeModal"
    @toggleFavorite="handleFavoriteClick"
    @addToItinerary="addToItinerary"
  />
</template>

<script setup>
import { ref,computed } from 'vue'; 
// 🌟 修正導入路徑：從 components/ 到 src/config/ 需要退回一層
import { MAIN_CATEGORIES, CATEGORY_MAPPING } from '../config/constants'; 
import PlaceModal from './PlaceModal.vue';

const props = defineProps({
  place: {
    type: Object,
    required: true
  },
  imageSrc: {
    type: String,
    required: true
  },
  cityName: {
    type: String,
    required: true
  },
  isFavorite: {
    type: Boolean,
    required: false
  }
});

const emit = defineEmits(['toggleFavorite', 'addToItinerary']);

// Modal 狀態
const isModalOpen = ref(false);
const modalPlace = ref(null);
const isLoadingDetails = ref(false);
const detailError = ref(null);

// 🔥 開啟 Modal 並載入詳細資料
const openModal = async () => {
  console.log('🔍 開啟 Modal:', props.place.placeName);
  
  // 先顯示基本資料
  modalPlace.value = { ...props.place };
  isModalOpen.value = true;
  
  // 如果有 Google Place ID，載入詳細資料
  if (props.place.placeGoogleId) {
    await loadPlaceDetails(props.place.placeGoogleId);
  }
};

// 🔥 載入景點詳細資料（包含多張照片）
const loadPlaceDetails = async (googlePlaceId) => {
  isLoadingDetails.value = true;
  detailError.value = null;
  
  try {
    console.log('📡 正在載入詳細資料:', googlePlaceId);
    
    const response = await fetch(
      `http://localhost:8080/api/places/google/${googlePlaceId}/details`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ 詳細資料載入成功:', data);
    console.log('📸 照片數量:', data.photos?.length || 0);
    
    if (data.photos && data.photos.length > 0) {
      console.log('📷 第一張照片:', data.photos[0]);
    }
    
    // 🔥 合併詳細資料到 modalPlace
    modalPlace.value = {
      ...modalPlace.value,
      ...data
    };
    
  } catch (error) {
    console.error('❌ 載入詳細資料失敗:', error);
    detailError.value = '無法載入景點詳細資訊';
  } finally {
    isLoadingDetails.value = false;
  }
};

// 關閉 Modal
const closeModal = () => {
  isModalOpen.value = false;
  modalPlace.value = null;
  detailError.value = null;
};

// 收藏按鈕
const handleFavoriteClick = () => {
  console.log('❤️ 點擊收藏按鈕:', props.place.placeId);
  emit('toggleFavorite', props.place);
};

// 加入行程
const addToItinerary = () => {
  console.log('➕ 加入行程:', props.place.placeId);
  emit('addToItinerary', props.place);
};

</script>

<style scoped>
/* 景點卡片樣式 */
.place-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.place-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.place-card:hover .card-footer-actions {
  opacity: 1;
}

.card-image-wrapper {
    width: 100%;
    height: 230px; /* 固定圖片高度 */
    overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s ease;
}

.place-card:hover .card-image {
  transform: scale(1.05);
}

.card-content {
  padding: 1rem;
  flex-grow: 1;
}

.card-header {
    margin-bottom: 0.25rem;
}

.card-content h3 {
  margin-bottom: 0.25rem; /* 縮小標題間距 */
  font-size: 1.1rem;
  color: #333;
  /* 確保標題不會佔用太多行 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 80%; /* 避免標題太長 */
}

.card-content p {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.rating {
  font-size: 0.9rem;
  font-weight: 600;
  color: #f59e0b;
  margin-left: 0.5rem;
  flex-shrink: 0;
}

.city-name {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.category-icon-text {
    font-size: 0.85rem;
    color: #4b5563;
    margin: 0;
}

.card-footer-actions {
  position: absolute;
  top: 280px;
  left: 1rem;
  right: 1rem;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
  z-index: 10;
  opacity: 0;
  transition: opacity 0.3s;
}

.favorite-btn {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #e5e7eb;;
  border-radius: 50%;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  order: 1;
}

.favorite-btn.active {
  color: white;
}

.favorite-btn:hover {
  background: #e5e7eb;
}

.add-to-itinerary-group {
  display: flex;
  border-radius: 50px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  order: 2;
}

.add-to-itinerary-main-btn {
  padding: 0.75rem 1.25rem;
  background: #fca311;
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.add-to-itinerary-main-btn:hover {
  background: #e0920f;
}

.arrow-down {
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 5px solid white;
}

.add-to-itinerary-plus-btn {
  width: 50px;
  height: 50px;
  background: white;
  color: #fca311;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  font-weight: bold;
}

.add-to-itinerary-plus-btn:hover {
  background: #f0f0f0;
  color: #e0920f;
}

</style>