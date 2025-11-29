// src/config/constants.js
export const API_BASE_URL = 'http://localhost:8080/api/places';
export const API_CITIES_URL = 'http://localhost:8080/api/cities';
export const PHOTOS_BASE_URL = 'http://localhost:8080/photos';

export const CATEGORY_MAPPING = {
  '景點': [
    'tourist_attraction', 'museum', 'park', 'art_gallery', 'zoo', 
    'amusement_park', 'shopping_mall', 'night_club', 'gym', 'spa', 
    'movie_theater', 'library', 'aquarium', 'stadium', 'church', 
    'temple', 'mosque', 'hindu_temple', 'synagogue', 'store', 
    'point_of_interest', 'establishment'
  ],
  '美食': ['restaurant', 'cafe', 'bar'],
  '住宿': ['campground', 'rv_park', 'lodging']
};

export const MAIN_CATEGORIES = [
  { name: '景點', icon: '🏛️' },
  { name: '美食', icon: '🍽️' },
  { name: '住宿', icon: '🏨' }
];

export const BACK_MAIN_CATEGORIES = {
  attractions: '🏛️ 景點',
  food: '🍽️ 美食',
  accommodation: '🏨 住宿'
};

// 🔥 詳細的分類對應（用於子分類選擇和篩選）
export const BACK_CATEGORY_MAPPING = {
  attractions: [
    { value: 'tourist_attraction', label: '觀光景點', icon: '🎭' },
    { value: 'museum', label: '博物館', icon: '🏛️' },
    { value: 'art_gallery', label: '美術館', icon: '🎨' },
    { value: 'park', label: '公園', icon: '🌳' },
    { value: 'zoo', label: '動物園', icon: '🦁' },
    { value: 'amusement_park', label: '遊樂園', icon: '🎢' },
    { value: 'aquarium', label: '水族館', icon: '🐠' },
    { value: 'shopping_mall', label: '購物中心', icon: '🏬' },
    { value: 'night_club', label: '夜店', icon: '🎵' },
    { value: 'gym', label: '健身房', icon: '💪' },
    { value: 'spa', label: '水療', icon: '🧖' },
    { value: 'movie_theater', label: '電影院', icon: '🎬' },
    { value: 'library', label: '圖書館', icon: '📚' },
    { value: 'stadium', label: '體育場', icon: '🏟️' },
    { value: 'church', label: '教堂', icon: '⛪' },
    { value: 'temple', label: '寺廟', icon: '🛕' }
  ],
  food: [
    { value: 'restaurant', label: '餐廳', icon: '🍽️' },
    { value: 'cafe', label: '咖啡廳', icon: '☕' },
    { value: 'bar', label: '酒吧', icon: '🍺' }
  ],
  accommodation: [
    { value: 'lodging', label: '飯店', icon: '🏨' },
    { value: 'campground', label: '露營地', icon: '⛺' },
    { value: 'rv_park', label: 'RV停車場', icon: '🚐' }
  ]
};

