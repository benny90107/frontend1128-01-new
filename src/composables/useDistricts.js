// src/composables/useDistricts.js

import { ref } from 'vue';

// 假設這是您的後端 API 基礎 URL
const API_URL = 'http://localhost:8080/api'; 

const allDistricts = ref([]);
const loadingDistricts = ref(false);

export function useDistricts() {
    const fetchDistricts = async () => {
        if (allDistricts.value.length > 0) return; // 避免重複載入
        loadingDistricts.value = true;
        
        try {
            // 呼叫您後端提供的行政區 API
            const response = await fetch(`${API_URL}/districts`);
            
            if (!response.ok) {
                throw new Error('無法載入行政區資料');
            }
            
            const data = await response.json();
            allDistricts.value = data;
            
            console.log(`✅ 成功載入 ${data.length} 筆行政區`);
        } catch (error) {
            console.error('📡 載入行政區錯誤:', error);
        } finally {
            loadingDistricts.value = false;
        }
    };

    return {
        allDistricts,
        loadingDistricts,
        fetchDistricts,
        // 額外的輔助函式：根據 City ID 取得行政區列表
        getDistrictsByCityId: (cityId) => {
            if (!cityId) return [];
            // 注意：這裡使用 == 來匹配字串 cityId 和數字 district.cityId (如果後端是數字)
            return allDistricts.value
                .filter(d => d.cityId == cityId) 
                .map(d => d.districtName) // 提取名稱
                .sort();
        }
    };
}