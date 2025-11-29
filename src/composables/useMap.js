import { ref } from 'vue';

const showMapMode = ref(false);
const mapLoaded = ref(false);

export function useMap() {
  const onMapLoaded = () => {
    mapLoaded.value = true;
    console.log('🗺️ 地圖已載入');
  };

  const sendDataToMap = () => {
  };
  const focusPlaceOnMap = () => {

  };

  return {
    showMapMode,
    mapLoaded,
    onMapLoaded,
    sendDataToMap, // 保留空函數避免錯誤
    focusPlaceOnMap // 保留空函數避免錯誤
  };
}