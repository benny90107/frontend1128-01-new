<template>
  <div class="map-container">
    <!-- 地圖 -->
    <div ref="mapRef" class="google-map"></div>

    <!-- 🔥 新增景點彈窗 - Google Maps 風格 -->
    <Teleport to="body">
      <div v-if="showAddPlacePopup" class="add-place-overlay" @click="closeAddPlacePopup"></div>
      <div v-if="showAddPlacePopup" class="add-place-popup google-style">
        <!-- 🔥 真實地圖預覽（可移動但不可點擊） -->
        <div class="popup-map-preview">
          <div ref="previewMapRef" class="preview-map"></div>
          <button class="popup-close" @click="closeAddPlacePopup">×</button>
        </div>

        <!-- 表單內容 -->
        <div class="popup-content">
          <h3 class="popup-title">新增自訂景點</h3>
          
          <form @submit.prevent="handleSubmitPlace">
            <!-- 景點名稱 -->
            <div class="form-field name-field">
              <input 
                v-model="newPlace.placeName" 
                type="text" 
                placeholder="輸入景點名稱"
                required
                class="place-name-input"
              >
            </div>

            <!-- 地址 -->
            <div class="form-field">
              <div class="field-icon">📍</div>
              <input 
                v-model="newPlace.address" 
                type="text" 
                placeholder="地址（選填）"
                class="field-input"
              >
            </div>

            <!-- 🔥 經緯度顯示 -->
            <div class="coordinates-display">
              <div class="coordinate-item">
                <span class="coordinate-label">緯度</span>
                <span class="coordinate-value">{{ newPlace.latitude }}</span>
              </div>
              <div class="coordinate-item">
                <span class="coordinate-label">經度</span>
                <span class="coordinate-value">{{ newPlace.longitude }}</span>
              </div>
            </div>

            <!-- 類別下拉選單 -->
            <div class="form-field">
              <div class="field-icon">🏷️</div>
              <select v-model="newPlace.category" class="field-select">
                <option value="">類別</option>
                <option value="tourist_attraction">景點</option>
                <option value="restaurant">美食</option>
                <option value="lodging">住宿</option>
                <option value="other">其他</option>
              </select>
            </div>

            <!-- 照片（未來擴充） -->
            <div class="form-field clickable">
              <div class="field-icon">📷</div>
              <span class="field-label">相片</span>
            </div>

            <!-- 備註 -->
            <div class="form-field textarea-field">
              <textarea 
                v-model="newPlace.notes" 
                placeholder="新增備註（選填）"
                class="field-textarea"
                rows="3"
              ></textarea>
            </div>

            <!-- 按鈕區 -->
            <div class="popup-actions">
              <button 
                type="submit" 
                class="btn-primary" 
                :disabled="isSubmitting"
              >
                {{ isSubmitting ? '新增中...' : '加到收藏' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { useCustomPlaces } from '../composables/useCustomPlaces';

const props = defineProps({
  places: {
    type: Array,
    default: () => []
  },
  cities: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['placeClick', 'customPlaceAdded']);

// Composable
const {
  customPlaces,
  loadCustomPlaces,
  addCustomPlace,
  deleteCustomPlace
} = useCustomPlaces();

// 地圖相關
const mapRef = ref(null);
const previewMapRef = ref(null);
let map = null;
let previewMap = null;
let previewMarker = null;
let customInfoWindow = null; // 🔥 改用自訂彈窗
let markers = {};
let ratingBadges = {};
let customPlaceMarkers = {};
let currentZoom = 13;
let currentHighlightedMarker = null;

// 彈窗狀態
const showAddPlacePopup = ref(false);
const isSubmitting = ref(false);
const newPlace = ref({
  placeName: '',
  latitude: '',
  longitude: '',
  address: '',
  category: '',
  notes: ''
});

// 🔥 初始化地圖
onMounted(async () => {
  try {
    await initMap();
    loadCustomPlaces();
  } catch (error) {
    console.error('❌ 地圖初始化失敗:', error);
  }
});

// 🔥 監聽景點變化
watch(() => props.places, (newPlaces) => {
  if (map && newPlaces.length > 0) {
    updateMarkers();
    fitMapBounds();
  }
}, { deep: true });

// 🔥 監聽自訂景點變化
watch(customPlaces, (newCustomPlaces) => {
  if (map) {
    Object.values(customPlaceMarkers).forEach(marker => marker.setMap(null));
    customPlaceMarkers = {};
    
    newCustomPlaces.forEach(place => {
      createCustomPlaceMarker(place);
    });
  }
}, { deep: true });

// 🔥 監聽彈窗開啟，初始化預覽地圖
watch(showAddPlacePopup, async (isOpen) => {
  if (isOpen) {
    await nextTick();
    setTimeout(() => {
      initPreviewMap();
    }, 100);
  } else {
    if (previewMap) {
      previewMap = null;
    }
    if (previewMarker) {
      previewMarker = null;
    }
  }
});

// 🔥 初始化主地圖
async function initMap() {
  try {
    const apiKey = await fetchGoogleMapsKey();
    await loadGoogleMapsScript(apiKey);
    
    await nextTick();
    
    if (!mapRef.value) {
      console.error('❌ mapRef 不存在');
      return;
    }
    
    map = new google.maps.Map(mapRef.value, {
      center: { lat: 25.0330, lng: 121.5654 },
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
      clickableIcons: false,
      gestureHandling: 'greedy',
      mapTypeId: 'roadmap',
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_CENTER
      },
      fullscreenControlOptions: {
        position: google.maps.ControlPosition.RIGHT_TOP
      },
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        },
        {
          featureType: "poi.business",
          stylers: [{ visibility: "off" }]
        }
      ]
    });

    map.addListener('zoom_changed', () => {
      currentZoom = map.getZoom();
      updateMarkerVisibility();
    });

    map.addListener('click', (event) => {
      handleMapClick(event.latLng);
    });

    console.log('🗺️ Google Maps 初始化完成');
  } catch (error) {
    console.error('❌ 地圖初始化失敗:', error);
    throw error;
  }
}

// 🔥 初始化預覽地圖
async function initPreviewMap() {
  if (!previewMapRef.value || !window.google) {
    console.error('❌ 預覽地圖 ref 不存在或 Google Maps 未載入');
    return;
  }

  const lat = parseFloat(newPlace.value.latitude);
  const lng = parseFloat(newPlace.value.longitude);

  if (isNaN(lat) || isNaN(lng)) {
    console.error('❌ 無效的經緯度');
    return;
  }

  const position = { lat, lng };

  try {
    previewMap = new google.maps.Map(previewMapRef.value, {
      center: position,
      zoom: 16,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: false,
      clickableIcons: false,
      gestureHandling: 'greedy',
      disableDoubleClickZoom: true,
      draggable: true,
      scrollwheel: false,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        }
      ]
    });

    previewMarker = new google.maps.Marker({
      position: position,
      map: previewMap,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#FF6B6B',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 3
      },
      animation: google.maps.Animation.DROP
    });

    console.log('🗺️ 預覽地圖初始化完成');
  } catch (error) {
    console.error('❌ 預覽地圖初始化錯誤:', error);
  }
}

// 🔥 載入 Google Maps Script
function loadGoogleMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&language=zh-TW`;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// 🔥 取得 API Key
async function fetchGoogleMapsKey() {
  try {
    const response = await fetch('http://localhost:8080/api/places/google-maps-key');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data.apiKey;
  } catch (error) {
    console.error('❌ 無法取得 API Key:', error);
    throw error;
  }
}

// 🔥 更新標記
function updateMarkers() {
  if (!map) return;
  
  Object.values(markers).forEach(m => m.setMap(null));
  Object.values(ratingBadges).forEach(b => b.setMap(null));
  markers = {};
  ratingBadges = {};
  
  const zoom = map.getZoom();
  
  props.places.forEach((place) => {
    const lat = Number(place.latitude);
    const lng = Number(place.longitude);
    
    if (isNaN(lat) || isNaN(lng)) return;

    if (zoom < 14) {
      createRatingBadge(place, lat, lng);
    } else {
      createNumberMarker(place, lat, lng);
    }
  });
}

// 🔥 根據縮放更新標記
function updateMarkerVisibility() {
  updateMarkers();
}

// 🔥 創建評分標記
function createRatingBadge(place, lat, lng) {
  if (!place.rating) return;
  
  const markerDiv = document.createElement('div');
  markerDiv.className = 'rating-badge';
  markerDiv.id = `badge-${place.placeId}`;
  markerDiv.innerHTML = `
    <span class="star">⭐</span>
    <span>${place.rating}</span>
  `;

  class RatingBadge extends google.maps.OverlayView {
    constructor(position, map) {
      super();
      this.position = position;
      this.div = markerDiv;
      this.setMap(map);
    }

    onAdd() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(this.div);

      this.div.addEventListener('click', (e) => {
        e.stopPropagation();
        emit('placeClick', place);
        focusMarker(place);
      });

      this.div.addEventListener('mouseenter', () => {
        showInfoWindow(place, this.position);
      });

      this.div.addEventListener('mouseleave', () => {
        hidePopup();
      });
    }

    draw() {
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      
      if (position) {
        this.div.style.position = 'absolute';
        this.div.style.left = (position.x - 35) + 'px';
        this.div.style.top = (position.y - 18) + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }

    getPosition() {
      return this.position;
    }
  }

  const badge = new RatingBadge(
    new google.maps.LatLng(lat, lng),
    map
  );

  ratingBadges[place.placeId] = badge;
}

// 🔥 創建編號標記（如果沒有評分就不創建）
function createNumberMarker(place, lat, lng) {
  if (!place.rating) return;
  
  const markerDiv = document.createElement('div');
  markerDiv.className = 'custom-marker';
  markerDiv.id = `marker-${place.placeId}`;
  markerDiv.innerHTML = `
    <span class="star">⭐</span>
    <span>${place.rating}</span>
  `; 

  class CustomMarker extends google.maps.OverlayView {
    constructor(position, map) {
      super();
      this.position = position;
      this.div = markerDiv;
      this.setMap(map);
    }

    onAdd() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(this.div);

      this.div.addEventListener('click', (e) => {
        e.stopPropagation();
        emit('placeClick', place);
        focusMarker(place);
      });

      this.div.addEventListener('mouseenter', () => {
        showInfoWindow(place, this.position);
      });

      this.div.addEventListener('mouseleave', () => {
        hidePopup();
      });
    }

    draw() {
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      
      if (position) {
        this.div.style.position = 'absolute';
        this.div.style.left = (position.x - 21) + 'px';
        this.div.style.top = (position.y - 21) + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }

    getPosition() {
      return this.position;
    }
  }

  const marker = new CustomMarker(
    new google.maps.LatLng(lat, lng),
    map
  );

  markers[place.placeId] = marker;
}

// 🔥 創建自訂景點標記
function createCustomPlaceMarker(place) {
  const markerDiv = document.createElement('div');
  markerDiv.className = 'custom-marker';
  markerDiv.id = `custom-marker-${place.customPlaceId}`;
  markerDiv.style.background = '#10b981';
  markerDiv.innerHTML = `<span style="font-size: 16px;">📍</span>`;

  class CustomPlaceMarker extends google.maps.OverlayView {
    constructor(position, map) {
      super();
      this.position = position;
      this.div = markerDiv;
      this.setMap(map);
    }

    onAdd() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(this.div);

      this.div.addEventListener('click', () => {
        showCustomPlaceInfo(place, this.position);
      });

      this.div.addEventListener('mouseenter', () => {
        showCustomPlaceInfo(place, this.position);
      });

      this.div.addEventListener('mouseleave', () => {
        hidePopup();
      });
    }

    draw() {
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      
      if (position) {
        this.div.style.position = 'absolute';
        this.div.style.left = (position.x - 21) + 'px';
        this.div.style.top = (position.y - 21) + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }

    getPosition() {
      return this.position;
    }
  }

  const marker = new CustomPlaceMarker(
    new google.maps.LatLng(place.latitude, place.longitude),
    map
  );

  customPlaceMarkers[place.customPlaceId] = marker;
}

// 🔥 使用自訂 Overlay 顯示彈窗（無箭頭）
function showInfoWindow(place, position) {
  // 關閉之前的彈窗
  if (customInfoWindow) {
    customInfoWindow.setMap(null);
  }

  const getPlaceImage = (place) => {
    if (place.photo && place.photo.trim() !== '' && place.photo !== 'DOWNLOADED') {
      return place.photo.startsWith('http') 
        ? place.photo 
        : `http://localhost:8080/photos/${place.photo}`;
    }
    if (place.photoReference && place.photoReference.trim() !== '' && place.photoReference !== 'DOWNLOADED') {
      return place.photoReference.startsWith('http') 
        ? place.photoReference 
        : `http://localhost:8080/photos/${place.photoReference}`;
    }
    return 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%2280%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%2280%22%20fill%3D%22%23667eea%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20fill%3D%22%23ffffff%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E';
  };

  const popupDiv = document.createElement('div');
  popupDiv.className = 'custom-info-popup';
  popupDiv.innerHTML = `
    <div class="popup-inner">
      <img src="${getPlaceImage(place)}" alt="${place.placeName}" onerror="this.src='data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%2280%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%2280%22%20fill%3D%22%23667eea%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20fill%3D%22%23ffffff%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E'" />
      <div class="popup-info">
        <h3>${place.placeName}</h3>
      </div>
    </div>
  `;

  class CustomInfoWindow extends google.maps.OverlayView {
    constructor(position, map) {
      super();
      this.position = position;
      this.div = popupDiv;
      this.setMap(map);
    }

    onAdd() {
      const panes = this.getPanes();
      panes.floatPane.appendChild(this.div);
    }

    draw() {
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      
      if (position) {
        this.div.style.position = 'absolute';
        this.div.style.left = (position.x - 75) + 'px';
        this.div.style.top = (position.y - 140) + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }
  }

  customInfoWindow = new CustomInfoWindow(position, map);
}

// 顯示自訂景點資訊
function showCustomPlaceInfo(place, position) {
  // 關閉之前的彈窗
  if (customInfoWindow) {
    customInfoWindow.setMap(null);
  }

  const getCategoryName = (category) => {
    const categoryMap = {
      'tourist_attraction': '觀光景點',
      'museum': '博物館',
      'park': '公園',
      'amusement_park': '遊樂園',
      'art_gallery': '美術館',
      'night_market': '夜市',
      'shopping_mall': '購物中心',
      'restaurant': '餐廳',
      'cafe': '咖啡廳',
      'bar': '酒吧',
      'lodging': '住宿',
      'other': '其他'
    };
    return categoryMap[category] || '景點';
  };

  const popupDiv = document.createElement('div');
  popupDiv.className = 'custom-info-popup';
  popupDiv.innerHTML = `
    <div class="popup-inner">
      <div class="popup-info">
        <h3>${place.placeName}</h3>
        <div class="popup-meta">
          <span class="icon">📍</span>
          <span>自訂景點</span>
        </div>
        ${place.category ? `
          <div class="popup-category">
            <span class="icon">🏷️</span>
            <span>${getCategoryName(place.category)}</span>
          </div>
        ` : ''}
        ${place.notes ? `
          <div class="popup-notes">${place.notes}</div>
        ` : ''}
      </div>
    </div>
  `;

  class CustomInfoWindow extends google.maps.OverlayView {
    constructor(position, map) {
      super();
      this.position = position;
      this.div = popupDiv;
      this.setMap(map);
    }

    onAdd() {
      const panes = this.getPanes();
      panes.floatPane.appendChild(this.div);
    }

    draw() {
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      
      if (position) {
        this.div.style.position = 'absolute';
        this.div.style.left = (position.x - 75) + 'px';
        this.div.style.top = (position.y - 100) + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }
  }

  customInfoWindow = new CustomInfoWindow(position, map);
}

// 🔥 聚焦並移動地圖
function focusMarker(place) {
  if (!place) return;
  
  // 移除之前的高亮
  if (currentHighlightedMarker) {
    const prevMarkerEl = document.getElementById(`marker-${currentHighlightedMarker}`);
    const prevBadgeEl = document.getElementById(`badge-${currentHighlightedMarker}`);
    if (prevMarkerEl) prevMarkerEl.classList.remove('highlighted');
    if (prevBadgeEl) prevBadgeEl.classList.remove('highlighted');
  }
  
  // 🔥 先移動地圖
  const lat = Number(place.latitude);
  const lng = Number(place.longitude);
  
  if (!isNaN(lat) && !isNaN(lng)) {
    map.setZoom(16);
    map.panTo(new google.maps.LatLng(lat, lng));
  }
  
  // 🔥 等待地圖縮放完成後再加入閃爍動畫
  setTimeout(() => {
    const markerEl = document.getElementById(`marker-${place.placeId}`);
    const badgeEl = document.getElementById(`badge-${place.placeId}`);
    
    if (markerEl) {
      markerEl.classList.add('highlighted');
      currentHighlightedMarker = place.placeId;
      
      setTimeout(() => {
        markerEl.classList.remove('highlighted');
        if (currentHighlightedMarker === place.placeId) {
          currentHighlightedMarker = null;
        }
      }, 3000);
    }
    
    if (badgeEl) {
      badgeEl.classList.add('highlighted');
      currentHighlightedMarker = place.placeId;
      
      setTimeout(() => {
        badgeEl.classList.remove('highlighted');
        if (currentHighlightedMarker === place.placeId) {
          currentHighlightedMarker = null;
        }
      }, 3000);
    }
  }, 300);
}

// 🔥 調整地圖視野
function fitMapBounds() {
  if (!map) return;
  
  const bounds = new google.maps.LatLngBounds();
  
  props.places.forEach(place => {
    const lat = Number(place.latitude);
    const lng = Number(place.longitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      bounds.extend(new google.maps.LatLng(lat, lng));
    }
  });
  
  if (props.places.length > 0) {
    map.fitBounds(bounds);
  }
}

// 🔥 處理地圖點擊
function handleMapClick(latLng) {
  newPlace.value = {
    placeName: '',
    latitude: latLng.lat().toFixed(6),
    longitude: latLng.lng().toFixed(6),
    address: '',
    category: '',
    notes: ''
  };
  showAddPlacePopup.value = true;
}

// 關閉彈窗
function closeAddPlacePopup() {
  showAddPlacePopup.value = false;
  newPlace.value = {
    placeName: '',
    latitude: '',
    longitude: '',
    address: '',
    category: '',
    notes: ''
  };
}

// 🔥 提交新增景點
async function handleSubmitPlace() {
  isSubmitting.value = true;
  
  try {
    const placeData = {
      ...newPlace.value,
      latitude: parseFloat(newPlace.value.latitude),
      longitude: parseFloat(newPlace.value.longitude),
      placeType: newPlace.value.category || 'other'
    };
    
    const addedPlace = await addCustomPlace(placeData);
    
    emit('customPlaceAdded', addedPlace);
    
    closeAddPlacePopup();
    
    showSuccessMessage(`已將「${addedPlace.placeName}」加到收藏`);
    
  } catch (error) {
    console.error('❌ 新增失敗:', error);
    alert('新增失敗，請稍後再試');
  } finally {
    isSubmitting.value = false;
  }
}

// 🔥 顯示成功訊息
function showSuccessMessage(message) {
  const toast = document.createElement('div');
  toast.className = 'success-toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 2000);
}

// 🔥 顯示景點彈窗（給 MapSidebar hover 用）
function showPlacePopup(place) {
  const marker = markers[place.placeId] || ratingBadges[place.placeId];
  if (marker) {
    const position = marker.getPosition();
    showInfoWindow(place, position);
  }
}

// 🔥 隱藏彈窗
function hidePopup() {
  if (customInfoWindow) {
    customInfoWindow.setMap(null);
    customInfoWindow = null;
  }
}

// 🔥 高亮標記（變紅）- 不移動地圖
function highlightMarker(place) {
  console.log('🔴 highlightMarker 被呼叫:', place.placeName);
  
  // 移除之前的高亮
  document.querySelectorAll('.rating-badge, .custom-marker').forEach(el => {
    el.classList.remove('hover-highlight');
  });
  
  // 根據當前縮放等級決定要高亮哪個標記
  const currentZoom = map.getZoom();
  console.log('當前縮放等級:', currentZoom);
  
  if (currentZoom < 14) {
    // 縮小狀態：高亮 badge
    const badgeEl = document.getElementById(`badge-${place.placeId}`);
    if (badgeEl) {
      badgeEl.classList.add('hover-highlight');
      console.log('✅ badge 加入 hover-highlight');
    } else {
      console.warn('❌ 找不到 badge 元素');
    }
  } else {
    // 放大狀態：高亮 marker
    const markerEl = document.getElementById(`marker-${place.placeId}`);
    if (markerEl) {
      markerEl.classList.add('hover-highlight');
      console.log('✅ marker 加入 hover-highlight');
    } else {
      console.warn('❌ 找不到 marker 元素');
    }
  }
}

// 🔥 移除高亮
function removeHighlight() {
  document.querySelectorAll('.rating-badge, .custom-marker').forEach(el => {
    el.classList.remove('hover-highlight');
  });
}

// 🔥 暴露方法給父組件
defineExpose({
  fitMapBounds,
  updateMarkers,
  focusMarker,
  showPlacePopup,
  hidePopup,
  highlightMarker,
  removeHighlight
});

</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.google-map {
  width: 100%;
  height: 100%;
}

/* 🔥 Google Maps 風格彈窗 */
.add-place-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 9999;
  backdrop-filter: blur(2px);
}

.add-place-popup.google-style {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 16px;
  width: 480px;
  max-width: 90%;
  max-height: 85vh;
  overflow: hidden;
  z-index: 10000;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.24);
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translate(-50%, -40%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}

/* 🔥 真實地圖預覽區 */
.popup-map-preview {
  position: relative;
  height: 250px;
  background: #e5e7eb;
  overflow: hidden;
}

.preview-map {
  width: 100%;
  height: 100%;
}

.popup-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  font-size: 24px;
  color: #374151;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.2s;
  z-index: 10;
}

.popup-close:hover {
  background: white;
  transform: scale(1.1);
}

/* 彈窗內容 */
.popup-content {
  padding: 24px;
  max-height: calc(85vh - 250px);
  overflow-y: auto;
}

.popup-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px;
}

/* 🔥 經緯度顯示 */
.coordinates-display {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.coordinate-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.coordinate-label {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.coordinate-value {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  font-family: 'Courier New', monospace;
}

/* 表單欄位 */
.form-field {
  margin-bottom: 16px;
}

.form-field.name-field {
  margin-bottom: 24px;
}

.place-name-input {
  width: 100%;
  padding: 16px 0;
  border: none;
  border-bottom: 2px solid #e5e7eb;
  font-size: 18px;
  font-weight: 500;
  color: #1f2937;
  transition: border-color 0.2s;
}

.place-name-input:focus {
  outline: none;
  border-bottom-color: #667eea;
}

.place-name-input::placeholder {
  color: #9ca3af;
}

.form-field:not(.name-field):not(.textarea-field) {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  transition: background 0.2s;
}

.form-field:hover:not(.name-field):not(.textarea-field) {
  background: #f9fafb;
}

.form-field.clickable {
  cursor: pointer;
}

.field-icon {
  font-size: 20px;
  width: 24px;
  text-align: center;
  flex-shrink: 0;
}

.field-input,
.field-select {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 15px;
  color: #1f2937;
  padding: 4px 0;
}

.field-input:focus,
.field-select:focus {
  outline: none;
}

.field-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7280' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 32px;
}

.field-label {
  flex: 1;
  font-size: 15px;
  color: #6b7280;
}

.field-textarea {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s;
}

.field-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* 按鈕 */
.popup-actions {
  margin-top: 24px;
}

.btn-primary {
  width: 100%;
  padding: 14px 24px;
  background: #1a73e8;
  color: white;
  border: none;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.btn-primary:hover {
  background: #1557b0;
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 🔥 成功提示 Toast */
:global(.success-toast) {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%) translateY(100px);
  background: #1f2937;
  color: white;
  padding: 12px 24px;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  z-index: 10001;
  opacity: 0;
  transition: all 0.3s ease-out;
}

:global(.success-toast.show) {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* 滾動條 */
.popup-content::-webkit-scrollbar {
  width: 6px;
}

.popup-content::-webkit-scrollbar-track {
  background: transparent;
}

.popup-content::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

/* 響應式 */
@media (max-width: 640px) {
  .add-place-popup.google-style {
    width: 95%;
    max-height: 90vh;
  }

  .popup-map-preview {
    height: 200px;
  }

  .popup-content {
    padding: 20px;
  }

  .popup-title {
    font-size: 20px;
  }

  .coordinates-display {
    flex-direction: column;
    gap: 12px;
  }
}

/* 🔥 地圖標記樣式 */
:global(.rating-badge) {
  background: #4a90e2;
  color: white;
  padding: 10px 16px;
  border-radius: 25px;
  font-size: 11px;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(74, 144, 226, 0.5);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 4px;
  border: 3px solid white;
  transition: all 0.3s;
  cursor: pointer;
}

:global(.rating-badge:hover) {
  transform: scale(1.1);
  box-shadow: 0 5px 15px rgba(74, 144, 226, 0.7);
  background: #3a7bc8;
}

:global(.rating-badge.hover-highlight) {
  background: #ff4444 !important;
  transform: scale(1.15) !important;
  box-shadow: 0 6px 20px rgba(255, 68, 68, 0.8) !important;
  z-index: 1000 !important;
}

:global(.rating-badge.highlighted) {
  background: #ff4444;
  animation: pulse-badge 1.5s ease-in-out 2;
}

@keyframes pulse-badge {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(255, 68, 68, 0.6);
  }
  50% {
    transform: scale(1.15);
    box-shadow: 0 6px 20px rgba(255, 68, 68, 0.8);
  }
}

:global(.custom-marker) {
  background: #667eea;
  color: white;
  border: 3px solid white;
  border-radius: 50%;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.3s;
  cursor: pointer;
}

:global(.custom-marker:hover) {
  transform: scale(1.15);
  background: #764ba2;
  box-shadow: 0 6px 16px rgba(118, 75, 162, 0.5);
}

:global(.custom-marker.hover-highlight) {
  background: #ff4444 !important;
  transform: scale(1.25) !important;
  box-shadow: 0 8px 24px rgba(255, 68, 68, 0.8) !important;
  z-index: 1000 !important;
}

:global(.custom-marker.highlighted) {
  background: #ff4444;
  animation: pulse 1.5s ease-in-out 2;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1.2);
    box-shadow: 0 8px 24px rgba(255, 68, 68, 0.6);
  }
  50% {
    transform: scale(1.35);
    box-shadow: 0 12px 32px rgba(255, 68, 68, 0.8);
  }
}

/* 🔥 自訂彈窗樣式（取代 Google InfoWindow，無箭頭） */
:global(.custom-info-popup) {
  width: 150px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

:global(.custom-info-popup:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}

:global(.custom-info-popup .popup-inner) {
  width: 100%;
}

:global(.custom-info-popup img) {
  width: 100%;
  height: 80px;
  object-fit: cover;
  display: block;
}

:global(.custom-info-popup .popup-info) {
  padding: 8px 10px;
  background: white;
}

:global(.custom-info-popup h3) {
  font-size: 12px;
  margin: 0;
  color: #1f2937;
  line-height: 1.3;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

:global(.custom-info-popup .popup-meta) {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 11px;
  color: #6b7280;
}

:global(.custom-info-popup .popup-category) {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 11px;
  color: #6b7280;
}

:global(.custom-info-popup .popup-notes) {
  margin-top: 6px;
  font-size: 11px;
  color: #4b5563;
  line-height: 1.4;
}

:global(.custom-info-popup .icon) {
  font-size: 12px;
}
</style>