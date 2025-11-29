<template>
  <Teleport to="body">
    <div class="modal-overlay" @click="handleOverlayClick">
      <div class="modal-container" @click.stop>
        <!-- 關閉按鈕 -->
        <button class="close-btn" @click="$emit('close')" title="關閉">
          ✕
        </button>

        <!-- 載入中狀態 -->
        <div v-if="isLoading" class="loading-container">
          <div class="spinner"></div>
          <p>載入景點資訊中...</p>
        </div>

        <!-- 錯誤狀態 -->
        <div v-else-if="detailError" class="error-container">
          <span class="error-icon">⚠️</span>
          <p>{{ detailError }}</p>
          <button @click="$emit('close')" class="retry-btn">關閉</button>
        </div>

        <!-- 景點詳細資料 - Google Maps 風格 -->
        <div v-else class="modal-content">
          <!-- 左側：圖片區域 -->
          <div class="left-section">
            <!-- 主圖片 -->
            <div class="image-gallery">
              <img 
                :src="currentImage" 
                :alt="place.placeName"
                class="main-image"
                @error="handleImageError"
              />
              
              <!-- 圖片導航點點 -->
              <div v-if="allImages.length > 1" class="image-nav">
                <button 
                  v-for="(img, index) in allImages" 
                  :key="index"
                  :class="['nav-dot', { active: currentImageIndex === index }]"
                  @click="currentImageIndex = index"
                ></button>
              </div>

              <!-- 左右切換按鈕 -->
              <button 
                v-if="allImages.length > 1"
                class="nav-btn prev" 
                @click="previousImage"
              >
                ‹
              </button>
              <button 
                v-if="allImages.length > 1"
                class="nav-btn next" 
                @click="nextImage"
              >
                ›
              </button>
            </div>

            <!-- 圖片來源標籤 -->
            <div class="image-source">
              <span class="photographer-info">
                <img src="https://via.placeholder.com/32" alt="" class="avatar" />
              </span>
            </div>
          </div>

          <!-- 右側：資訊區域 -->
          <div class="right-section">
            <!-- 標題 -->
            <div class="header-section">
              <h1>{{ place.placeName }}</h1>
              
              <!-- Google 評價 -->
              <div class="rating-section">
                <span class="label">Google 評價</span>
                <div class="rating-detail">
                  <span class="star">⭐</span>
                  <span class="rating-value">{{ place.rating || 'N/A' }}</span>
                  <span v-if="place.userRatingsTotal || place.user_ratings_total" class="reviews-count">
                    ( {{ formatNumber(place.userRatingsTotal || place.user_ratings_total) }} )
                  </span>
                </div>
              </div>

              <!-- 加入行程次數 -->
              <div class="saved-count">
                加入行程 {{ place.userRatingsTotal ? Math.floor(place.userRatingsTotal / 10) : 0 }} 次
              </div>
            </div>

            <!-- 詳細資訊列表 -->
            <div class="info-list">
              <!-- 地址 -->
              <div class="info-item">
                <span class="icon">📍</span>
                <span class="text">{{ place.formatted_address || place.address || '台灣 北部' }}</span>
              </div>

              <!-- 簡介（可展開） -->
              <div v-if="place.editorial_summary || place.description" class="info-item expandable">
                <span class="icon">📄</span>
                <div class="expandable-content">
                  <p :class="{ collapsed: !descriptionExpanded }">
                    {{ place.editorial_summary?.overview || place.description || getDefaultDescription() }}
                  </p>
                  <button 
                    v-if="hasLongDescription()" 
                    @click="descriptionExpanded = !descriptionExpanded"
                    class="expand-btn"
                  >
                    {{ descriptionExpanded ? '顯示較少內容' : '顯示更多內容' }} 
                    <span class="arrow">{{ descriptionExpanded ? '▲' : '▼' }}</span>
                  </button>
                </div>
              </div>

              <!-- 分隔線 -->
              <div class="divider"></div>

              <!-- 快速操作按鈕 -->
              <div class="quick-actions">
                <a 
                  :href="`https://www.google.com/search?q=${encodeURIComponent(place.placeName)}`"
                  target="_blank"
                  class="action-btn"
                >
                  <span class="icon">🔍</span>
                  <span>Google</span>
                </a>
                <a 
                  v-if="place.website"
                  :href="place.website"
                  target="_blank"
                  class="action-btn"
                >
                  <span class="icon">🌐</span>
                  <span>{{ getDomainName(place.website) }}</span>
                </a>
                <a 
                  :href="getGoogleReviewsUrl()"
                  target="_blank"
                  class="action-btn"
                >
                  <span class="icon">💬</span>
                  <span>評論</span>
                </a>

                <a 
                  :href="getGooglePhotosUrl()"
                  target="_blank"
                  class="action-btn"
                >
                  <span class="icon">📸</span>
                  <span>照片</span>
                </a>
               
              </div>

              <!-- 分隔線 -->
              <div class="divider"></div>

              <!-- 網站連結 -->
              <div v-if="place.website" class="info-item clickable">
                <span class="icon">🌐</span>
                <a :href="place.website" target="_blank" class="link">
                  {{ place.website }}
                </a>
              </div>

              <!-- 電話 -->
              <div v-if="place.formatted_phone_number || place.international_phone_number" class="info-item">
                <span class="icon">📞</span>
                <a 
                  :href="`tel:${place.formatted_phone_number || place.international_phone_number}`"
                  class="link"
                >
                  {{ place.formatted_phone_number || place.international_phone_number }}
                </a>
              </div>

              <!-- 營業時間 -->
              <div v-if="place.opening_hours || place.current_opening_hours" class="info-item expandable">
                <span class="icon">🕐</span>
                <div class="expandable-content">
                  <div class="opening-status">
                    <span :class="['status-badge', isOpen ? 'open' : 'closed']">
                      {{ isOpen ? '營業中' : '休息中' }}
                    </span>
                    <span v-if="place.opening_hours?.weekday_text?.[new Date().getDay()]" class="today-hours">
                      {{ getTodayHours() }}
                    </span>
                  </div>
                  <button 
                    v-if="place.opening_hours?.weekday_text"
                    @click="hoursExpanded = !hoursExpanded"
                    class="expand-btn small"
                  >
                    {{ hoursExpanded ? '▲' : '▼' }}
                  </button>
                  <div v-if="hoursExpanded && place.opening_hours?.weekday_text" class="hours-list">
                    <div 
                      v-for="(hours, index) in place.opening_hours.weekday_text" 
                      :key="index"
                      class="hours-row"
                    >
                      {{ hours }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 底部操作區 -->
            <div class="footer-actions">
              
                <button 
                  :class="['icon-action', { active: isFavorite }]"
                  @click="$emit('toggleFavorite')"
                >
                  <span class="icon">{{ isFavorite ? '❤️' : '🤍' }}</span>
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
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  place: {
    type: Object,
    required: true
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  detailError: {
    type: String,
    default: null
  },
  imageSrc: {
    type: String,
    default: ''
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'toggleFavorite', 'addToItinerary']);

const currentImageIndex = ref(0);
const descriptionExpanded = ref(false);
const hoursExpanded = ref(false);
const imageLoadError = ref(false);

// 取得所有圖片
const allImages = computed(() => {
  const images = [];

  console.log('🖼️ PlaceModal - 處理照片');
  console.log('📦 props.place:', props.place);
  console.log('🏞️ props.imageSrc:', props.imageSrc);
  
  // 1️⃣ 本地主圖
  if (props.imageSrc && !imageLoadError.value) {
    console.log('✅ 加入本地主圖:', props.imageSrc);
    images.push(props.imageSrc);
  }
  
  // 2️⃣ Google API 的照片
  if (props.place.photos && Array.isArray(props.place.photos)) {
    console.log('📸 Google 照片數量:', props.place.photos.length);
    
    props.place.photos.forEach((photo, index) => {
      let photoUrl = null;
      
      if (photo.photo_reference) {
        photoUrl = `http://localhost:8080/api/places/photo/${photo.photo_reference}`;
        console.log(`📷 照片 ${index + 1} (photo_reference):`, photoUrl.substring(0, 80) + '...');
      } else if (photo.url) {
        photoUrl = photo.url.startsWith('http') 
          ? photo.url 
          : `http://localhost:8080${photo.url}`;
        console.log(`📷 照片 ${index + 1} (url):`, photoUrl);
      }
      
      if (photoUrl) {
        images.push(photoUrl);
      }
    });
  } else {
    console.log('⚠️ 沒有 photos 陣列');
  }

  // 3️⃣ 預設圖
  if (images.length === 0) {
    console.log('⚠️ 沒有任何照片，使用預設圖');
    images.push('https://via.placeholder.com/800x600/667eea/ffffff?text=' + 
      encodeURIComponent(props.place.placeName || '無圖片'));
  }
  
  console.log('🎨 總共圖片數量:', images.length);
  return images;
});
  

const currentImage = computed(() => allImages.value[currentImageIndex.value]);

// 圖片載入錯誤處理
const handleImageError = () => {
  console.error('圖片載入失敗:', currentImage.value);
  // 如果當前圖片載入失敗，嘗試下一張
  if (currentImageIndex.value < allImages.value.length - 1) {
    currentImageIndex.value++;
  } else {
    // 都失敗了，顯示預設圖
    imageLoadError.value = true;
  }
};

// 圖片導航
const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % allImages.value.length;
};

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0 
    ? allImages.value.length - 1 
    : currentImageIndex.value - 1;
};

// 格式化數字
const formatNumber = (num) => {
  if (!num) return '0';
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '萬';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};
//  取得 Google 搜尋 URL
const getGoogleSearchUrl = () => {
  const placeName = props.place.placeName || '';
  const address = props.place.formatted_address || props.place.address || '';
  const query = `${placeName} ${address}`.trim();
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
};

//  取得 Google 評論 URL
const getGoogleReviewsUrl = () => {
  const placeName = props.place.placeName || '';
  const address = props.place.formatted_address || props.place.address || '';
  
  // 如果有 Google Place ID，使用它
  if (props.place.googlePlaceId) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeName)}&query_place_id=${props.place.googlePlaceId}`;
  }
  
  // 否則使用名稱和地址搜尋，並加上 #lkt=LocalPoiReviews 參數
  const query = `${placeName} ${address}`.trim();
  return `https://www.google.com/search?hl=zh-TW&gl=tw&q=${encodeURIComponent(query)}#lkt=LocalPoiReviews&lpg=cid:${getPlaceCid()}`;
};

//  取得 Google 照片 URL
const getGooglePhotosUrl = () => {
  const placeName = props.place.placeName || '';
  const address = props.place.formatted_address || props.place.address || '';
  
  // 如果有 Google Place ID
  if (props.place.googlePlaceId) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeName)}&query_place_id=${props.place.googlePlaceId}`;
  }
  
  // 使用圖片搜尋
  const query = `${placeName} ${address} 台灣`.trim();
  return `https://www.google.com/search?hl=zh-TW&gl=tw&q=${encodeURIComponent(query)}&tbm=isch&udm=2`;
};

// 🆕 取得 Place CID (如果有的話)
const getPlaceCid = () => {
  // 這裡可以從 place 物件中提取 CID
  // 如果你的資料庫有存 CID，可以使用它
  // 否則返回空字串
  return props.place.cid || '';
};
// 取得網域名稱
const getDomainName = (url) => {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch {
    return 'Website';
  }
};

// 預設簡介
const getDefaultDescription = () => {
  return '這座博物館坐落在吸晴的幾何造型建築中，展示台灣當代藝術作品與國際藝術家創作。';
};

// 檢查是否有長簡介
const hasLongDescription = () => {
  const desc = props.place.editorial_summary?.overview || props.place.description || getDefaultDescription();
  return desc.length > 100;
};

// 營業狀態
const isOpen = computed(() => {
  if (props.place.opening_hours?.open_now !== undefined) {
    return props.place.opening_hours.open_now;
  }
  if (props.place.current_opening_hours?.open_now !== undefined) {
    return props.place.current_opening_hours.open_now;
  }
  return true; // 預設為營業中
});

// 今天的營業時間
const getTodayHours = () => {
  const today = new Date().getDay();
  const weekdayText = props.place.opening_hours?.weekday_text || props.place.current_opening_hours?.weekday_text;
  if (weekdayText && weekdayText[today]) {
    return weekdayText[today].split(': ')[1] || weekdayText[today];
  }
  return '';
};

// 點擊遮罩關閉
const handleOverlayClick = () => {
  emit('close');
};

// 監聽 Escape 鍵
const handleEscape = (e) => {
  if (e.key === 'Escape') {
    emit('close');
  }
};

// 重置狀態
watch(() => props.place, () => {
  currentImageIndex.value = 0;
  descriptionExpanded.value = false;
  hoursExpanded.value = false;
  imageLoadError.value = false;
});

// 鍵盤事件
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', handleEscape);
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-container {
  background: white;
  border-radius: 16px;
  max-width: 900px;
  width: 100%;
  max-height: 85vh;
  height: auto;
  overflow: hidden;
  display: flex;
  position: relative;
  animation: slideUp 0.3s ease-out;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* 關閉按鈕 */
.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.close-btn:hover {
  background: white;
  transform: scale(1.1);
}

/* 載入和錯誤狀態 */
.loading-container,
.error-container {
  padding: 4rem 2rem;
  text-align: center;
  width: 100%;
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

/* 主要內容 - 左右分割 */
.modal-content {
  display: flex;
  width: 100%;
  min-height: 500px;
  max-height: 85vh;
}

/* 左側：圖片區 */
.left-section {
  flex: 0 0 65%;
  display: flex;
  flex-direction: column;
  background: #000;
  position: relative;
  min-height: 400px;
}

.image-gallery {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: contain; /* 🔥 改為 contain，不會裁切圖片 */
  object-position: center;
}

.image-nav {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 2;
}

.nav-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-dot.active {
  background: white;
  width: 20px;
  border-radius: 4px;
}

.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  font-size: 32px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.nav-btn:hover {
  background: white;
  transform: translateY(-50%) scale(1.1);
}

.nav-btn.prev {
  left: 16px;
}

.nav-btn.next {
  right: 16px;
}

.image-source {
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  gap: 8px;
}

.photographer-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-size: 0.875rem;
}

.photographer-info .avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}

/* 右側：資訊區 */
.right-section {
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  overflow: hidden; /* 🔥 防止整體滾動 */
}

.header-section {
  padding: 24px 24px 12px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.header-section h1 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 12px;
  line-height: 1.3;
}

.rating-section {
  margin-bottom: 6px;
}

.rating-section .label {
  font-size: 0.8rem;
  color: #6b7280;
  display: block;
  margin-bottom: 4px;
}

.rating-detail {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-detail .star {
  font-size: 1rem;
}

.rating-value {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
}

.reviews-count {
  font-size: 0rem;
  color: #6b7280;
}

.saved-count {
  font-size: 0rem;
  color: #6b7280;
}

/* 資訊列表 */
.info-list {
  flex: 1;
  padding: 12px 20px; /* 🔥 縮小 padding */
  overflow-y: auto; /* 🔥 允許滾動 */
  min-height: 0; /* 🔥 允許收縮 */
  padding-bottom: 8px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #f3f4f6;
}

.info-item .icon {
  font-size: 1.1rem;
  flex-shrink: 0;
  width: 20px;
  text-align: center;
}

.info-item .text {
  flex: 1;
  color: #4b5563;
  line-height: 1.4;
  font-size: 0.8rem;
}

.info-item .link {
  flex: 1;
  color: #1d4ed8;
  text-decoration: none;
  line-height: 1.5;
  font-size: 0.8rem;
}

.info-item .link:hover {
  text-decoration: underline;
}

.info-item.expandable {
  flex-direction: row;
  align-items: flex-start;
}

.expandable-content {
  flex: 1;
}

.expandable-content p {
  margin: 0 0 8px;
  color: #4b5563;
  line-height: 1.6;
}

.expandable-content p.collapsed {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.expand-btn {
  background: none;
  border: none;
  color: #1d4ed8;
  font-size: 0.875rem;
  cursor: pointer;
  padding: 4px 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.expand-btn:hover {
  text-decoration: underline;
}

.expand-btn.small {
  font-size: 1rem;
}

.arrow {
  font-size: 0.75rem;
}

.divider {
  height: 1px;
  background: #e5e7eb;
  margin: 16px 0;
}

/* 快速操作按鈕 */
.quick-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding: 6px 0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: #f3f4f6;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  font-size: 0.8rem;
  color: #1f2937;
  text-decoration: none;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e5e7eb;
}

.action-btn .icon {
  font-size: 0.9rem;

}

/* 營業時間 */
.opening-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
}

.status-badge.open {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.closed {
  background: #fee2e2;
  color: #991b1b;
}

.today-hours {
  font-size: 0.875rem;
  color: #4b5563;
}

.hours-list {
  margin-top: 12px;
}

.hours-row {
  padding: 6px 0;
  font-size: 0.875rem;
  color: #4b5563;
  display: flex;
  justify-content: space-between;
}

/* 底部操作區 */
.footer-actions {
  padding: 12px 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: white;
  flex-shrink: 0;
  position: sticky;
}



.add-to-itinerary-group {
  display: flex;
  border-radius: 50px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
}

.add-to-itinerary-main-btn {
  padding: 0.6rem 1rem;
  background: #fca311;
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  font-size: 0.85rem;
  white-space: nowrap;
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
  width: 42px;
  height: 42px;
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
.action-icons {
  display: flex;
  gap: 12px;
}

.icon-action {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #e5e7eb;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 1.1rem;
}

.icon-action:hover {
  background: #f3f4f6;
  transform: scale(1.1);
}

.icon-action.active {
  background: #fee;
  border-color: #ff6b6b;
}

.plus-icon {
  font-size: 1.5rem;
  font-weight: bold;
}

/* 滾動條 */
.right-section::-webkit-scrollbar {
  width: 6px;
}

.right-section::-webkit-scrollbar-track {
  background: transparent;
}

.right-section::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}



/* 🔥 響應式設計 - 完整版 */

/* 🔥 響應式調整 */
@media (max-width: 1024px) {
  .modal-container {
    max-width: 90%;
  }

  .left-section {
    flex: 0 0 55%; /* 平板上稍微縮小圖片 */
  }
}

@media (max-width: 900px) {
  .modal-overlay {
    padding: 10px;
  }

  .modal-container {
    max-width: 95%;
    max-height: 90vh;
  }

  .modal-content {
    flex-direction: column;
    max-height: 90vh;
  }

  .left-section {
    flex: 0 0 45%; /* 圖片區域 */
    min-height: 300px;
    max-height: 45vh;
  }

  .right-section {
    flex: 1;
    min-height: 300px;
  }

  .header-section h1 {
    font-size: 1.1rem;
  }

  .footer-actions {
    padding: 10px 16px;
  }
}

@media (max-width: 600px) {
  .modal-overlay {
    padding: 0;
  }

  .modal-container {
    max-width: 100%;
    max-height: 100vh;
    height: 100vh;
    border-radius: 0;
  }

  .modal-content {
    max-height: 100vh;
  }

  .left-section {
    flex: 0 0 40%;
    min-height: 250px;
    max-height: 40vh;
  }

  .header-section {
    padding: 14px;
  }

  .header-section h1 {
    font-size: 1rem;
  }

  .info-list {
    padding: 10px 14px;
  }

  .footer-actions {
    padding: 10px 14px;
    flex-wrap: wrap;
  }

  .action-btn {
    padding: 5px 10px;
    font-size: 0.75rem;
  }

  .image-source {
    display: none;
  }
}

/* 非常小的螢幕 */
@media (max-width: 400px) {
  .left-section {
    flex: 0 0 35%;
    min-height: 200px;
    max-height: 35vh;
  }

  .header-section h1 {
    font-size: 0.95rem;
  }
}

/* 橫向模式 */
@media (max-height: 600px) and (orientation: landscape) {
  .modal-content {
    flex-direction: row;
  }

  .left-section {
    flex: 0 0 50%;
    max-height: none;
  }

  .right-section {
    flex: 1;
  }

  .image-source {
    display: flex;
  }
}


</style>