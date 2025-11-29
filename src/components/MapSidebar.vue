<template>
  <aside :class="['map-sidebar', { collapsed: mapSidebarCollapsed }]">
    <div class="sidebar-content">
      <!-- 標題列 -->
      <div class="sidebar-header">
        <div class="header-left">
          <span class="icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
            </svg>
          </span>
          <h2>熱門景點</h2>
        </div>
        <button 
          class="close-btn"
          @click="mapSidebarCollapsed = true"
          title="關閉景點列表"
        >
          ✕
        </button>
      </div>

      <!-- 景點列表 -->
      <div class="places-list">
        <div 
          v-for="(place, index) in places" 
          :key="place.placeId"
          :class="['place-item', { active: selectedPlaceId === place.placeId }]"
          @click="handlePlaceClick(place)"
          @mouseenter="handlePlaceMouseEnter(place)"
          @mouseleave="handlePlaceMouseLeave(place)"
        >
          <!-- 圖片區域 -->
          <div class="place-image-wrapper">
            <img :src="getPlaceImage(place)" :alt="place.placeName" />
          </div>

          <!-- 資訊區域 -->
          <div class="place-info">
            <!-- 左側：名稱和評分 -->
            <div class="info-left">
              <h3>{{ place.placeName }}</h3>
              
              <div class="place-meta">
                <span v-if="place.rating" class="rating">
                  ⭐ {{ place.rating }}
                </span>
                <span v-if="place.userRatingsTotal" class="reviews">
                  ({{ formatNumber(place.userRatingsTotal) }})
                </span>
              </div>
            </div>
            
            <!-- 右側：按鈕組 -->
            
              <button 
                :class="['favorite-btn', { active: isFavorite(place.placeId) }]"
                @click.stop="$emit('toggleFavorite', place)"
                :title="isFavorite(place.placeId) ? '取消收藏' : '加入收藏'"
              >
                {{ isFavorite(place.placeId) ? '❤️' : '🤍' }}
              </button>
            <div class="add-to-itinerary-group map-card-itinerary-group"> 
              <button 
                class="add-to-itinerary-main-btn"
                @click.stop="$emit('addToItinerary', place)"
                title="加入行程"
              >
                加入行程 <span class="arrow-down"></span>
              </button>
              <button 
                class="add-to-itinerary-plus-btn"
                @click.stop="$emit('addToItinerary', place)"
                title="快速加入"
              >
                +
              </button>
            </div> 
          </div>
        </div>

        <!-- 空狀態 -->
        <div v-if="places.length === 0" class="empty-state">
          <span class="icon">🗺️</span>
          <p>沒有符合的景點</p>
        </div>
      </div>
    </div>
  </aside>

  <!-- 展開按鈕 -->
  <button 
    v-show="mapSidebarCollapsed"
    class="map-sidebar-expand-btn"
    @click="mapSidebarCollapsed = false"
    title="展開景點列表"
  >
    <span class="icon">☰</span>
  </button>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  places: {
    type: Array,
    required: true
  },
  selectedPlaceId: {
    type: Number,
    default: null
  },
  getPlaceImage: {
    type: Function,
    required: true
  },
  getCityName: {
    type: Function,
    required: true
  },
  isFavorite: {
    type: Function,
    required: true
  }
});

const emit = defineEmits([
  'selectPlace', 
  'toggleFavorite', 
  'addToItinerary', 
  'focusOnMap', 
  'hoverPlace',
  'focusPlaceOnMap',
  'removeHighlight'
]);

const mapSidebarCollapsed = ref(false);

const formatNumber = (num) => {
  if (!num) return '0';
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// 🔥 處理滑鼠移入 - 觸發地圖聚焦和彈窗
const handlePlaceMouseEnter = (place) => {
  console.log('🔴 滑鼠移入:', place.placeName);
  emit('hoverPlace', place, true); // 顯示地圖彈窗
  emit('focusPlaceOnMap', place); // 地圖聚焦並變紅
};

// 🔥 處理滑鼠移出 - 只關閉彈窗
const handlePlaceMouseLeave = (place) => {
  console.log('⚪ 滑鼠移出:', place.placeName);
  emit('hoverPlace', place, false); // 關閉彈窗
  emit('removeHighlight'); // 移除地圖標記高亮
};

// 🔥 處理點擊 - 打開詳細資料 Modal
const handlePlaceClick = (place) => {
  emit('selectPlace', place);
};
</script>

<style scoped>
.map-sidebar {
  position: fixed;
  left: 80px;
  top: 72px;
  width: 360px;
  height: calc(100vh - 72px);
  background: white;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
  z-index: 80;
  display: flex;
  flex-direction: column;
  border-radius: 0 12px 12px 0;
}

.map-sidebar.collapsed {
  transform: translateX(-360px);
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* 標題列 */
.sidebar-header {
  padding: 1rem 1.25rem;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-left .icon {
  font-size: 1.2rem;
}

.sidebar-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f3f4f6;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #6b7280;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #1f2937;
}

/* 景點列表 */
.places-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
}

.place-item {
  background: white;
  border-radius: 12px;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  position: relative;
}

.place-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(0);
  opacity: 1;
}

.place-item.active {
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);
  border: 2px solid #667eea;
}

/* 圖片容器 */
.place-image-wrapper {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.place-image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.place-item:hover .place-image-wrapper img {
  transform: scale(1.05);
}

.place-item:hover .action-buttons {
  opacity: 1;
  transform: translateX(0);
}

.place-item:hover .favorite-btn {
  opacity: 1;
  transform: translateY(0);
}


.favorite-btn {
  position: absolute;
  bottom: 80px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.2s;
  z-index: 2;
  opacity: 0;
}

.favorite-btn:hover {
  transform: scale(1.1);
  background: white;
}

.favorite-btn.active {
  background: white;
  opacity: 1;
}

/* 🔥 資訊區域 - Flexbox 左右排列 */
.place-info {
  padding: 12px 16px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  background: white;
}

/* 左側：名稱和評分 */
.info-left {
  flex: 1;
  min-width: 0;
}

.place-info h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 6px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 評分和評論數 */
.place-meta {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating {
  font-size: 0.85rem;
  font-weight: 600;
  color: #f59e0b;
}

.reviews {
  font-size: 0.8rem;
  color: #6b7280;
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

/* 空狀態 */
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: #9ca3af;
}

.empty-state .icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
}

/* 展開按鈕 */
.map-sidebar-expand-btn {
  position: fixed;
  left: 100px;
  top: 80px;
  width: 48px;
  height: 48px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 50%;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #667eea;
  transition: all 0.3s;
  z-index: 79;
}

.map-sidebar-expand-btn:hover {
  background: #667eea;
  color: white;
  transform: scale(1.1);
}

/* 滾動條樣式 */
.places-list::-webkit-scrollbar {
  width: 6px;
}

.places-list::-webkit-scrollbar-track {
  background: transparent;
}

.places-list::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.places-list::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .map-sidebar {
    left: 0;
    width: 100%;
    max-width: 360px;
  }

  .map-sidebar.collapsed {
    transform: translateX(-100%);
  }

  .map-sidebar-expand-btn {
    left: 0;
  }
}
</style>