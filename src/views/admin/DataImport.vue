<template>
  
  <div class="data-import-page">
    <div class="page-header">
      <h1>📥 資料匯入</h1>
      <p>從 Google Places API 搜尋並匯入景點資料</p>
    </div>
    
    <!-- 搜尋區塊 -->
    <div class="search-section">
        <div class="search-card">
          <h2>🔍 搜尋景點</h2>
        </div>

      <div class="card-body">
        <div class="search-form-horizontal">
          <!-- 城市選擇 -->
          <div class="form-item">
            <label>城市</label>
            <select v-model="searchParams.cityId" @change="onCityChange">
              <option value="">請選擇城市</option>
              <option v-for="city in cities" :key="city.cityId" :value="city.cityId">
                {{ city.cityName }}
              </option>
            </select>
          </div>

          <!-- 主分類選擇 -->
          <div class="form-item">
            <label>主分類</label>
            <select v-model="selectedMainType" @change="onMainTypeChange">
              <option value="">請選擇主分類</option>
              <option v-for="type in mainTypes" :key="type.typeId" :value="type.typeId">
                {{ type.typeName }}
              </option>
            </select>
          </div>
          <!-- 關鍵字 -->
          <div class="form-item">
            <label>關鍵字（選填）</label>
            <input 
              type="text" 
              v-model="searchParams.keyword" 
              placeholder="例如：夜市、咖啡廳"
            />
          </div>
        </div>
      

        <!-- 子分類選擇（多選） -->
        <div class="form-item-full" v-if="subTypes.length > 0">
          <div class="subtype-header">
          <label>子分類（可多選）</label>
            <button @click="selectAllSubTypes" class="btn-select-all">
              全選子類別
            </button>
            <button @click="deselectAllSubTypes" class="btn-select-all">
              取消全選
            </button>
          </div>
          <div class="checkbox-group">
            <label v-for="subType in subTypes" :key="subType.typeId" class="checkbox-label">
              <input 
                type="checkbox" 
                :value="subType.googleType" 
                v-model="searchParams.placeTypes"
              />
              <span>{{ subType.typeName }}</span>
            </label>
          </div>
        </div>

        <!-- 篩選條件 -->
        <div class="filter-section">
          <h4>🎯 篩選條件</h4>
          
          <div class="filter-grid">
            <div class="filter-item">
              <label class="checkbox-label">
                <input type="checkbox" v-model="searchParams.requirePhoto" />
                <span>只顯示有照片的景點</span>
              </label>
            </div>
            
            <div class="filter-item">
              <label class="checkbox-label">
                <input type="checkbox" v-model="searchParams.hideExists" />
                <span>隱藏已存在的景點</span>
              </label>
            </div>
            
            <div class="filter-item">
              <label>最低評分</label>
              <input 
                type="number" 
                v-model.number="searchParams.minRating" 
                min="0" 
                max="5" 
                step="0.1"
                placeholder="0-5"
              />
            </div>
            
            <div class="filter-item">
              <label>最少評論數</label>
              <input 
                type="number" 
                v-model.number="searchParams.minReviews" 
                min="0"
                step="50"
                placeholder="例如：10"
              />
            </div>
            
            <div class="filter-item">
              <label>搜尋數量</label>
              <input 
                type="number" 
                v-model.number="searchParams.count" 
                min="0" 
                max="100"
                step="5"
                placeholder="預設 20"
              />
            </div>
          </div>
        </div>

        <!-- 搜尋按鈕 -->
        <div class="form-actions">
          <button 
            @click="searchPlaces" 
            :disabled="searching || !searchParams.cityId || !searchParams.placeTypes || searchParams.placeTypes.length === 0"
            class="btn-primary"
          >
            <span class="icon">🔍</span>
            {{ searching ? '搜尋中...' : '查用篩選' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 預覽結果 -->
    <div class="preview-section" v-if="previewPlaces.length > 0">
      <div class="preview-header">
        <div class="header-left">
          <h3>📋 景點列表</h3>
          <span class="count-badge">共 {{ previewPlaces.length }} 筆</span>
        </div>
        
        <div class="preview-actions">
          <button @click="selectAll" class="btn-secondary">全選</button>
          <button @click="deselectAll" class="btn-secondary">取消全選</button>
          <button 
            @click="confirmImport" 
            :disabled="importing || selectedPlaces.length === 0"
            class="btn-success"
          >
            <span class="icon">✅</span>
            {{ importing ? '匯入中...' : `確認匯入 (${selectedPlaces.length})` }}
          </button>
        </div>
      </div>

      <div class="table-wrapper">
      <div class="preview-table">
        <div class="table-header">
          <div class="col-checkbox">選擇</div>
          <div class="col-name">景點名稱</div>
          <div class="col-category">分類</div>
          <div class="col-rating">評分</div>
          <div class="col-address">地址</div>
          <div class="col-status">狀態</div>
        </div>

        <div 
          v-for="place in previewPlaces" 
          :key="place.placeId || place.place_id || place.googlePlaceId"
          class="table-row"
          :class="{ selected: isSelected(place) }"
          >
          <div class="col-checkbox">
            <input 
              type="checkbox" 
              :checked="isSelected(place)"
              @change="toggleSelect(place)"
            />
          </div>
          
          <div class="col-name">
            <div class="place-info">
              <img 
                v-if="place.photoReference"
                :src="`http://localhost:8080/api/places/photo/${place.photoReference}?maxwidth=100`"
                :alt="place.name"
                @error="handleImageError"
                class="place-thumbnail"
              />
              <div class="place-name-wrapper">
                <span class="place-name">{{ place.name }}</span>
              </div>
            </div>
          </div>
          
          <div class="col-category">
            <span class="badge badge-blue">景點</span>
          </div>
          
          <div class="col-rating">
            <span v-if="place.rating">⭐ {{ place.rating }}</span>
            <span v-else class="text-muted">-</span>
            <small v-if="place.userRatingsTotal" class="review-count">
              ({{ place.userRatingsTotal }})
            </small>
          </div>
          
          <div class="col-address">
            <span class="text-truncate">{{ place.address || '-' }}</span>
          </div>
          
          <div class="col-status">
            <span v-if="place.exists" class="badge badge-red">已存在</span>
            <span v-else class="badge badge-green">可匯入</span>
          </div>
        </div>
      </div>
      </div>
    </div>

    <!-- 無結果提示 -->
    <div class="no-results" v-if="!searching && previewPlaces.length === 0 && hasSearched">
      <div class="no-results-icon">😕</div>
      <p>沒有找到符合條件的景點</p>
      <p class="text-muted">請嘗試調整搜尋條件或篩選設定</p>
    </div>
  </div>
  
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { cityService } from '@/api/cityService';
import { placeTypeService } from '@/api/placeTypeService';
import { placeService } from '@/api/placeService';
import AdminLayout from '@/components/layout/AdminLayout.vue';

// 狀態管理
const cities = ref([]);
const mainTypes = ref([]);
const subTypes = ref([]);
const selectedMainType = ref('');

const searching = ref(false);
const importing = ref(false);
const hasSearched = ref(false);

const previewPlaces = ref([]);
const selectedPlaces = ref([]);

// 搜尋參數
const searchParams = ref({
  cityId: '',
  placeTypes: [],
  keyword: '',
  count: 20,
  requirePhoto: false,
  hideExists: true,
  minRating: 2.0,
  minReviews: 100
});

// 當城市改變時
const onCityChange = () => {
  previewPlaces.value = [];
  selectedPlaces.value = [];
  hasSearched.value = false;
};

// 當主分類改變時
const onMainTypeChange = async () => {
  subTypes.value = [];
  searchParams.value.placeTypes = [];
  
  if (selectedMainType.value) {
    try {
      const response = await placeTypeService.getSubTypes(selectedMainType.value);
      subTypes.value = response.data;
      console.log('✅ 載入子分類:', subTypes.value.length, '個');
    } catch (error) {
      console.error('❌ 載入子分類失敗:', error);
    }
  }
};

// 搜尋景點
const searchPlaces = async () => {
  searching.value = true;
  previewPlaces.value = [];
  selectedPlaces.value = [];
  hasSearched.value = true;
  
  try {
    const city = cities.value.find(c => c.cityId == searchParams.value.cityId);
    
    if (!city) {
      alert('請選擇城市');
      searching.value = false;
      return;
    }
    
    if (!searchParams.value.placeTypes || searchParams.value.placeTypes.length === 0) {
      alert('請至少選擇一個子分類');
      searching.value = false;
      return;
    }
    
    const requestData = {
      cityId: searchParams.value.cityId,
      cityName: city.cityName,
      placeTypes: searchParams.value.placeTypes,
      keyword: searchParams.value.keyword || '',
      count: searchParams.value.count || 20,
      requirePhoto: searchParams.value.requirePhoto || false,
      hideExists: searchParams.value.hideExists !== false,
      minRating: searchParams.value.minRating || 0,
      minReviews: searchParams.value.minReviews || 0
    };
    
    console.log('📤 發送請求:', requestData);
    
    const response = await placeService.previewPlaces(requestData);
    const result = response.data;
    
    if (result.success) {
      previewPlaces.value = result.places;
      console.log('✅ 搜尋成功:', result.total, '個景點');
    } else {
      alert('搜尋失敗: ' + result.message);
    }
  } catch (error) {
    console.error('❌ 搜尋錯誤:', error);
    
    if (error.response?.data?.message) {
      alert(`搜尋失敗:\n\n${error.response.data.message}`);
    } else {
      alert('搜尋失敗: ' + error.message);
    }
  } finally {
    searching.value = false;
  }
};


// 檢查景點是否被選中
const isSelected = (place) => {
  // 🔥 關鍵修復：支援多種 ID 欄位名稱
  const placeId = place.placeId || place.place_id || place.googlePlaceId;
  
  if (!placeId) {
    console.warn('⚠️ 景點缺少 ID:', place.name);
    return false;
  }
  
  // 檢查是否在已選清單中
  const result = selectedPlaces.value.some(p => {
    const selectedId = p.placeId || p.place_id || p.googlePlaceId;
    return String(selectedId) === String(placeId);  // 🔥 轉字串比對
  });
  
  return result;
};

// 切換選擇狀態
const toggleSelect = (place) => {
  const placeId = place.placeId || place.place_id || place.googlePlaceId;
  
  if (!placeId) {
    console.error('❌ 無法切換：景點缺少 ID');
    return;
  }
  
  console.log('========================================');
  console.log('🖱️ 點擊景點:', place.name);
  console.log('   placeId:', placeId);
  console.log('   當前選中數量:', selectedPlaces.value.length);
  
  if (isSelected(place)) {
    // 已選中 -> 取消選中
    selectedPlaces.value = selectedPlaces.value.filter(p => {
      const selectedId = p.placeId || p.place_id || p.googlePlaceId;
      return String(selectedId) !== String(placeId);  // 🔥 轉字串比對
    });
    console.log('   ✅ 取消選中，剩餘:', selectedPlaces.value.length);
  } else {
    // 未選中 -> 加入選中
    selectedPlaces.value.push(place);
    console.log('   ✅ 已選中，總計:', selectedPlaces.value.length);
  }
  
  console.log('   最終選中的景點:', selectedPlaces.value.map(p => p.name));
  console.log('========================================');
};

// 全選
const selectAll = () => {
  selectedPlaces.value = [...previewPlaces.value];
  console.log('✅ 全選:', selectedPlaces.value.length, '個景點');
};

// 取消全選
const deselectAll = () => {
  selectedPlaces.value = [];
  console.log('✅ 取消全選');
};

// 全選子分類
const selectAllSubTypes = () => {
  searchParams.value.placeTypes = subTypes.value.map(subType => subType.googleType);
  console.log('✅ 全選子分類:', searchParams.value.placeTypes);
};

// 取消全選子分類
const deselectAllSubTypes = () => {
  searchParams.value.placeTypes = [];
  console.log('✅ 取消全選子分類');
};

// 確認匯入 
const confirmImport = async () => {
  if (selectedPlaces.value.length === 0) {
    alert('請至少選擇一個景點');
    return;
  }
  
  if (!confirm(`確定要匯入 ${selectedPlaces.value.length} 個景點嗎？`)) {
    return;
  }
  
  importing.value = true;
  
  try {
    // 🔥 關鍵修復：確保每個景點都有完整的 cityId 和 cityName
    const city = cities.value.find(c => c.cityId == searchParams.value.cityId);
    
    if (!city) {
      alert('找不到城市資訊，請重新選擇城市');
      importing.value = false;
      return;
    }
    
    // 🔥 重新格式化每個景點的資料，確保包含完整的 cityId 和 cityName
    const placesToImport = selectedPlaces.value.map(place => {
      // 確保 cityId 是數字類型
      const cityId = parseInt(city.cityId);
      
  const formattedPlace = {
    placeId: place.place_id || place.placeId || place.googlePlaceId,
    name: place.name,
    address: place.address || '',
    cityId: cityId,
    cityName: city.cityName,
    latitude: place.latitude || null,
    longitude: place.longitude || null,
    rating: place.rating || null,
    userRatingsTotal: place.userRatingsTotal || place.user_ratings_total || 0,
    photoReference: place.photoReference || place.photo_reference || null,  // 🔥 檢查這行
    referenceUrl: place.url || place.referenceUrl || null,
    types: place.types || []
  };
      
      console.log('格式化景點:', {
        name: formattedPlace.name,
        placeId: formattedPlace.placeId,
        cityId: formattedPlace.cityId,
        cityName: formattedPlace.cityName,
        address: formattedPlace.address
      });
      
      return formattedPlace;
    });
    
    console.log('📦 第一個景點的完整資料:', placesToImport[0]);
    
    // 🔥 發送請求，使用正確的格式
    const requestData = {
      places: placesToImport
    };
    
    console.log('📤 發送請求體:', requestData);
    
    const response = await placeService.confirmImport(placesToImport);
    
    console.log('📥 後端回應:', response.data);
    
    const result = response.data;
    
    if (result.success) {
      let message = `✅ 成功匯入 ${result.imported} 個景點！`;
      
      if (result.skipped > 0) {
        message += `\n⊘ 跳過 ${result.skipped} 個已存在的景點`;
      }
      
      if (result.errors && result.errors.length > 0) {
        message += `\n\n❌ 失敗 ${result.errors.length} 個:\n`;
        result.errors.forEach((error, index) => {
          message += `${index + 1}. ${error}\n`;
        });
      }
      
      alert(message);

      resetSearchForm();
      
      // // 清空選擇並重新搜尋
      // selectedPlaces.value = [];
      
      // // 可選：重新搜尋以更新列表
      // if (result.imported > 0) {
      //   await searchPlaces();
      // }
      
      console.log('✅ 匯入流程完成');
    } else {
      alert('❌ 匯入失敗: ' + (result.message || '未知錯誤'));
    }
  } catch (error) {
    
    console.error('❌ 匯入錯誤:', error);
    
    let errorMessage = '❌ 匯入失敗';
    
    if (error.response?.data?.message) {
      errorMessage += ':\n\n' + error.response.data.message;
      
      // 如果有錯誤列表，也顯示出來
      if (error.response.data.errors && error.response.data.errors.length > 0) {
        errorMessage += '\n\n錯誤詳情:\n';
        error.response.data.errors.forEach((err, index) => {
          errorMessage += `${index + 1}. ${err}\n`;
        });
      }
    } else if (error.message) {
      errorMessage += ': ' + error.message;
    }
    
    alert(errorMessage);
  } finally {
    importing.value = false;
  }
};

// 圖片載入失敗處理
const handleImageError = (event) => {
  event.target.style.display = 'none';
};

// 🔥 清空搜尋條件
const resetSearchForm = () => {
  searchParams.value = {
    cityId: '',
    placeTypes: [],
    keyword: '',
    count: 20,
    requirePhoto: false,
    hideExists: true,
    minRating: 2.0,
    minReviews: 100
  };
  selectedMainType.value = '';
  subTypes.value = [];
  previewPlaces.value = [];
  selectedPlaces.value = [];
  hasSearched.value = false;
  
  console.log('🔄 已清空搜尋條件');
};

// 初始化
onMounted(async () => {
  try {
    const cityResponse = await cityService.getAllCities();
    cities.value = cityResponse.data;
    console.log('✅ 載入城市:', cities.value.length, '個');
    
    const typeResponse = await placeTypeService.getMainTypes();
    mainTypes.value = typeResponse.data;
    console.log('✅ 載入主分類:', mainTypes.value.length, '個');
  } catch (error) {
    console.error('❌ 載入失敗:', error);
    alert('載入資料失敗，請重新整理頁面');
  }
});
</script>

<style scoped>
/* ==================== 頁面容器 ==================== */
.data-import-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
  color: #e0e0e0;
}

/* ==================== 頁面標題 ==================== */
.page-header {
  flex-shrink: 0;
  margin-bottom: 0px;
}

.page-header h1 {
  color: #ffffff;
  font-size: 1.75rem;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.page-header p {
  color: #9e9e9e;
  font-size: 0.9rem;
  margin: 0;
}

/* ==================== 🔥 搜尋區塊 - 橫向佈局 ==================== */
.search-section {
  flex-shrink: 0;
  background: #1e1e1e;
  border: 1px solid #2d2d2d;
  border-radius: 12px;
  overflow:auto;
  margin-bottom: 14px;
}

.search-card {
  padding: 16px 20px;
  background: #141414;
  border-bottom: 1px solid #2d2d2d;
}

.search-card h2 {
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
}

.card-body {
  padding: 20px;
}

/* 🔥 橫向表單佈局 */
.search-form-horizontal {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) minmax(220px, 1fr) minmax(250px, 2fr); 
  gap: 20px;
  margin-bottom: 20px;

}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-item-full {
  margin-top: 20px;
  margin-bottom: 20px;
}

/* 🔥 子分類標題區域（包含全選按鈕） */
.subtype-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.subtype-header label {
  color: #b0b0b0;
  font-size: 0.85rem;
  font-weight: 500;
}

/* 🔥 全選子分類按鈕 */
.btn-select-all {
  padding: 6px 16px;
  background: #2a2a2a;
  border: 1px solid #3d3d3d;
  border-radius: 6px;
  color: #10b981;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-select-all:hover {
  background: #333;
  border-color: #10b981;
}

.form-item label,
.form-item-full label {
  color: #b0b0b0;
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 6px;
}

.form-item select,
.form-item input[type="text"],
.form-item input[type="number"] {
  width: 100%;
  padding: 10px 14px;
  background: #2d2d2d;
  border: 1px solid #3d3d3d;
  border-radius: 8px;
  color: #e0e0e0;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.form-item select:focus,
.form-item input:focus {
  outline: none;
  border-color: #4a9eff;
  background: #353535;
  box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.1);
}

.form-item select option {
  background: #2d2d2d;
  color: #e0e0e0;
}

/* 🔥 表格容器 - 修正 overflow */
.table-wrapper {
  width: 100%;
  overflow: auto;  /* 允許橫向捲動 */
}

.preview-table {
  background: #1e1e1e;
  border-radius: 8px;
  overflow: hidden;
  min-width: 600px;  /* 設定最小寬度 */
}

/* 🔥 Scrollbar 樣式 */
.table-wrapper::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: #4d4d4d;
  border-radius: 4px;
}

/* Checkbox 群組 */
.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
  padding: 15px;
  background: #2d2d2d;
  border-radius: 8px;
  border: 1px solid #3d3d3d;
  max-height: 200px;
  overflow-y: auto;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: background 0.2s;
}

.checkbox-label:hover {
  background: #353535;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #4a9eff;
}

.checkbox-label span {
  color: #e0e0e0;
  font-size: 14px;
}

/* 篩選條件區域 */
.filter-section {
  margin-top: 20px;
  padding: 20px;
  background: #2d2d2d;
  border-radius: 8px;
  border: 1px solid #3d3d3d;
}

.filter-section h4 {
  margin: 0 0 15px 0;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-item label:not(.checkbox-label) {
  color: #b0b0b0;
  font-size: 0.85rem;
  font-weight: 500;
}

.filter-item input[type="number"] {
  width: 100%;
  padding: 10px 14px;
  background: #353535;
  border: 1px solid #3d3d3d;
  border-radius: 8px;
  color: #e0e0e0;
  font-size: 0.9rem;
}

.filter-item input[type="number"]:focus {
  outline: none;
  border-color: #4a9eff;
  box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.1);
}

/* 按鈕區域 */
.form-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #4a9eff 0%, #3b82f6 100%);
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.3);
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(74, 158, 255, 0.4);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
}

.btn-primary:disabled {
  background: #4d4d4d;
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
  box-shadow: none;
}

.btn-secondary {
  background: #3d3d3d;
  color: #e0e0e0;
  padding: 8px 16px;
  border: 1px solid #4d4d4d;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #4d4d4d;
  border-color: #5d5d5d;
}

.btn-success {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.btn-success:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.btn-success:disabled {
  background: #4d4d4d;
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
  box-shadow: none;
}

.icon {
  font-size: 1rem;
}

/* ==================== 預覽區塊 ==================== */
.preview-section {
  background: #1e1e1e;
  border: 1px solid #2d2d2d;
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
  
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #2d2d2d;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h3 {
  margin: 0;
  color: #ffffff;
  font-size: 1.2rem;
  font-weight: 600;
}

.count-badge {
  background: #2d2d2d;
  color: #9e9e9e;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.8rem;
}

.preview-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* 表格樣式 */
.preview-table {
  background: #1e1e1e;
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 60px 1fr 120px 150px 200px 100px;
  gap: 15px;
  padding: 12px 15px;
  background: #2d2d2d;
  border-radius: 8px 8px 0 0;
  font-weight: 600;
  color: #b0b0b0;
  font-size: 0.8rem;
  text-transform: uppercase;
}

.table-row {
  display: grid;
  grid-template-columns: 60px 1fr 120px 150px 200px 100px;
  gap: 15px;
  padding: 15px;
  border-bottom: 1px solid #2d2d2d;
  transition: all 0.2s;
  align-items: center;
}

.table-row:hover {
  background: #252525;
}

.table-row.selected {
  background: rgba(74, 158, 255, 0.1);
  border-left: 3px solid #4a9eff;
}

.col-checkbox {
  display: flex;
  justify-content: center;
}

.col-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #4a9eff;
}

.place-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.place-thumbnail {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid #3d3d3d;
  flex-shrink: 0;
}

.place-name-wrapper {
  flex: 1;
  min-width: 0;
}

.place-name {
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 500;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.badge-blue {
  background: rgba(74, 158, 255, 0.2);
  color: #4a9eff;
}

.badge-green {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.badge-red {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.col-rating {
  color: #e0e0e0;
  font-size: 0.9rem;
}

.review-count {
  color: #9e9e9e;
  margin-left: 4px;
  font-size: 0.8rem;
}

.text-truncate {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #9e9e9e;
  font-size: 0.85rem;
}

.text-muted {
  color: #6e6e6e;
}

/* 無結果提示 */
.no-results {
  text-align: center;
  padding: 60px 20px;
  background: #1e1e1e;
  border-radius: 12px;
  border: 1px solid #2d2d2d;
  margin-top: 20px;
}

.no-results-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.no-results p {
  margin: 10px 0;
  font-size: 1rem;
  color: #e0e0e0;
}

.no-results .text-muted {
  color: #9e9e9e;
  font-size: 0.9rem;
}

/* ==================== 響應式設計 ==================== */

/* 大螢幕 */
@media (min-width: 1400px) {
  .search-form-horizontal {
    grid-template-columns: 300px 300px 1fr;
    gap: 24px;
  }
  
  .filter-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}

/* 中等螢幕 */
@media (max-width: 1200px) {
  .search-form-horizontal {
    grid-template-columns: 1fr 1fr 1.5fr;
    gap: 16px;
  }
  
  .filter-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 50px 1fr 100px 120px 150px 80px;
    gap: 10px;
    font-size: 0.85rem;
  }
}

/* 平板 */
@media (max-width: 900px) {
  .search-form-horizontal {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .filter-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .preview-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .table-header {
    display: none;
  }
  
  .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 12px;
  }
}

/* 手機 */
@media (max-width: 640px) {
  .data-import-page {
    padding: 16px;
  }
  
  .search-form-horizontal {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .filter-grid {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-success {
    width: 100%;
    justify-content: center;
  }
  
  .preview-actions {
    width: 100%;
  }
  
  .preview-actions button {
    flex: 1;
  }
}

/* Scrollbar 樣式 */
.checkbox-group::-webkit-scrollbar {
  width: 8px;
}

.checkbox-group::-webkit-scrollbar-track {
  background: #1e1e1e;
  border-radius: 4px;
}

.checkbox-group::-webkit-scrollbar-thumb {
  background: #4d4d4d;
  border-radius: 4px;
}

.checkbox-group::-webkit-scrollbar-thumb:hover {
  background: #5d5d5d;
}
</style>