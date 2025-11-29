import { ref } from 'vue';
import { cityService } from '@/api/cityService';

export function useCities() {
  const cities = ref([]);
  const loading = ref(false);
  const error = ref(null);

  // 取得所有城市
  const fetchCities = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await cityService.getAllCities();
      cities.value = response.data;
      console.log('✅ 城市載入成功:', cities.value.length, '筆');
    } catch (err) {
      error.value = err.message;
      console.error('❌ 城市載入失敗:', err);
    } finally {
      loading.value = false;
    }
  };

  // 根據 cityId 取得城市名稱
  const getCityName = (cityId) => {
    const city = cities.value.find(c => c.cityId === cityId);
    return city ? city.cityName : '未知';
  };

  return {
    cities,
    loading,
    error,
    fetchCities,
    getCityName
  };
}