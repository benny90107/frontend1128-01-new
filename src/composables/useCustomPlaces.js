import { ref } from 'vue';

const customPlaces = ref([]);

export function useCustomPlaces() {
  // 載入自訂景點
  const loadCustomPlaces = () => {
    const stored = localStorage.getItem('customPlaces');
    if (stored) {
      customPlaces.value = JSON.parse(stored);
      console.log('📍 載入自訂景點:', customPlaces.value.length, '個');
    }
  };

  // 儲存到 localStorage
  const saveCustomPlaces = () => {
    localStorage.setItem('customPlaces', JSON.stringify(customPlaces.value));
    console.log('💾 已儲存', customPlaces.value.length, '個自訂景點');
  };

  // 新增自訂景點
  const addCustomPlace = (placeData) => {
    const newPlace = {
      customPlaceId: Date.now(),
      ...placeData,
      createdAt: new Date().toISOString()
    };
    
    customPlaces.value.push(newPlace);
    saveCustomPlaces();
    
    return newPlace;
  };

  // 刪除自訂景點
  const deleteCustomPlace = (customPlaceId) => {
    customPlaces.value = customPlaces.value.filter(
      p => p.customPlaceId !== customPlaceId
    );
    saveCustomPlaces();
  };

  // 更新自訂景點
  const updateCustomPlace = (customPlaceId, updates) => {
    const index = customPlaces.value.findIndex(
      p => p.customPlaceId === customPlaceId
    );
    
    if (index !== -1) {
      customPlaces.value[index] = {
        ...customPlaces.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      saveCustomPlaces();
    }
  };

  return {
    customPlaces,
    loadCustomPlaces,
    addCustomPlace,
    deleteCustomPlace,
    updateCustomPlace
  };
}