<template>
  <div class="top-navbar">
    <!-- 城市下拉選單 -->
    <select 
      :value="filterCity || ''" 
      @change="handleCityChange"
      class="city-select"
    >
      <option value="">全部城市</option>
      <option 
        v-for="city in cities" 
        :key="city.cityId" 
        :value="city.cityId"
      >
        {{ city.cityName }}  
      </option>
    </select>

    <!-- 搜尋列 -->
    <div class="search-bar" style="cursor: auto;">
      <span>🔍</span>
      <input 
        type="text" 
        placeholder="搜尋景點名稱..." 
        :value="searchQuery"
        @input="$emit('update:searchQuery', $event.target.value)"
        @keyup.enter="$emit('confirmSearch')"
      />
      <button 
        v-if="searchQuery" 
        class="clear-search-btn" 
        @click="clearSearch"
      >
        ✕
      </button>

    </div>
  
    <!-- 分類按鈕 -->
    <button 
      :class="['category-tag', { active: !filterMainCategory }]"
      @click="$emit('update:filterMainCategory', null)"
    >
      全部
    </button>
    <button 
      v-for="category in mainCategories" 
      :key="category.name"
      :class="['category-tag', { active: filterMainCategory === category.name }]"
      @click="$emit('update:filterMainCategory', category.name)"
    >
      {{ category.icon }} {{ category.name }}
    </button>
    
    <!-- 地圖按鈕 -->
    <button 
      :class="['map-view-btn', { 'active-map': showMapMode }]"
      @click="$emit('update:showMapMode', !showMapMode)"
      title="地圖/列表模式切換"
    >
      {{ showMapMode ? '查看列表' : '查看地圖' }}
    </button>
    
    <!-- 珍藏按鈕 -->
    <button 
      :class="['icon-btn-square', { active: showFavorites }]"
      @click="$emit('update:showFavorites', !showFavorites)"
      title="收藏"
    >
      ❤️
    </button>
  </div>
</template>

<script setup>
import { MAIN_CATEGORIES } from '../../config/constants';

defineProps({
  cities: Array,
  filterCity: [String, Number],
  filterMainCategory: String,
  showMapMode: Boolean,
  showFavorites: Boolean,
  searchQuery: String
});

const emit = defineEmits([
  'update:filterCity', 
  'update:showMapMode', 
  'update:searchQuery',
  'update:showFavorites',
  'filterMainCategory',
  'confirmSearch'
]);

const mainCategories = MAIN_CATEGORIES;



const clearSearch = () => {
  // 1. 清空輸入
  emit('update:searchQuery', ''); 
  // 2. 觸發確認，讓 App.vue 知道要用空字串來過濾
  emit('confirmSearch');
};

// 處理城市選擇變更
const handleCityChange = (event) => {
  emit('update:filterCity', event.target.value);
};
</script>

<style scoped>
.top-navbar {
  display: flex;
  align-items: center;
  gap: 10px; 
  padding: 12px 20px;
  background: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 90;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  flex-shrink: 0;
  min-height: 72px;
  max-height: 90px;
  width: 100%;
}

.city-select {
  background-color: #6d95d4;
  color: white;
  padding: 10px 18px;
  border: none;
  border-radius: 8px 0 0 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  white-space: nowrap;
  height: 48px; 
  transition: background-color 0.2s;
}

.city-select:hover {
  background-color: #5a7fb8;
}

.city-select:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(109, 149, 212, 0.3);
}

/* 確保選單選項樣式正確 */
.city-select option {
  background: white;
  color: #333;
  padding: 8px;
}

.city-select option:first-child {
  font-weight: 600;
}

.search-bar {
  position: relative;
  display: flex;
  align-items: center;
}

.search-bar input {
  padding: 10px 15px;
  padding-right: 40px;
  border: 1px solid #e5e7eb;
  border-left: none;
  border-radius: 0 8px 8px 0;
  font-size: 1rem;
  width: 280px;
  height: 48px; 
  outline: none;
  background-color: #f8f9fa; 
  cursor: pointer;
}

.clear-search-btn {
  position: absolute;
  right: 15px; /* 調整位置 */
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: #999;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  z-index: 10;
}

.clear-search-btn:hover {
  color: #333;
}

.category-tag {
  padding: 0.625rem 1.25rem;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s;
  white-space: nowrap;
  color: #666;
}

.category-tag:hover {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.category-tag.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.25);
}

.icon-btn-square {
  padding: 8px 16px;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.3s;
}

.icon-btn-square:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.icon-btn-square.active {
  background: #6366f1;
  color: white;
  border-color: #6366f1;
}

.map-view-btn {
  padding: 0.65rem 1.15rem;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.3s;
  white-space: nowrap;
  color: #666;
}

.map-view-btn.active-map {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}
</style>