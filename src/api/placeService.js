// src/api/placeService.js
// 完整的景點 API 服務

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/places';

/**
 * 景點 API 服務
 */
export const placeService = {


  
  // ==================== 前端查詢 API（只返回啟用的景點） ====================
  
  /**
   * 取得所有啟用的景點
   */
  async getActivePlaces() {
    const response = await axios.get(`${API_BASE_URL}/active`);
    return response;
  },
  
  /**
   * 根據城市查詢啟用的景點
   */
  async getActivePlacesByCity(cityId) {
    const response = await axios.get(`${API_BASE_URL}/active/city/${cityId}`);
    return response;
  },
  
  /**
   * 根據類型查詢啟用的景點
   */
  async getActivePlacesByType(placeType) {
    const response = await axios.get(`${API_BASE_URL}/active/type/${placeType}`);
    return response;
  },
  
  /**
   * 根據城市和類型查詢啟用的景點
   */
  async getActivePlacesByCityAndType(cityId, placeType) {
    const response = await axios.get(
      `${API_BASE_URL}/active/city/${cityId}/type/${placeType}`
    );
    return response;
  },
  
  /**
   * 搜尋啟用的景點
   */
  async searchActivePlaces(keyword) {
    const response = await axios.get(`${API_BASE_URL}/active/search`, {
      params: { keyword }
    });
    return response;
  },

  // ==================== 後台管理 API（返回所有景點） ====================
  
  /**
   * 取得所有景點（後台用）
   */
  async getAllPlaces() {
    const response = await axios.get(`${API_BASE_URL}`);
    return response;
  },
  
  /**
   * 根據 ID 取得景點（後台用）
   */
  async getPlaceById(placeId) {
    const response = await axios.get(`${API_BASE_URL}/admin/${placeId}`);
    return response;
  },
  
  /**
   * 🔥 更新景點（包括狀態）
   */
  async updatePlace(placeId, placeData) {
    const response = await axios.put(`${API_BASE_URL}/${placeId}`, placeData);
    return response;
  },
  
  /**
   * 🔥 新增景點
   */
  async createPlace(placeData) {
    const response = await axios.post(`${API_BASE_URL}`, placeData);
    return response;
  },
  
  /**
   * 🔥 刪除景點
   */
  async deletePlace(placeId) {
    const response = await axios.delete(`${API_BASE_URL}/${placeId}`);
    return response;
  },

  // ==================== 照片相關 API ====================
  
  /**
   * 取得景點照片 URL
   */
  getPlaceImageUrl(place) {
    if (place.photo) {
      return `${API_BASE_URL}/photo/${place.photo}`;
    }
    if (place.photoReference) {
      return `${API_BASE_URL}/photo/${place.photoReference}`;
    }
    return '/placeholder.jpg';
  },

  // ==================== Google Places API ====================
  
  /**
   * 搜尋 Google Places
   */
  async searchGooglePlaces(searchData) {
    const response = await axios.post(
      'http://localhost:8080/api/google-places/search',
      searchData
    );
    return response;
  },

  /**
 * 🔥 預覽搜尋景點（資料匯入用）
 */
  async previewPlaces(searchData) {
    const response = await axios.post(
      `${API_BASE_URL}/import/preview`,
      searchData
    );
    return response;
  },
  
  /**
   * 確認匯入景點
   */
  async confirmImport(places) {
    console.log('📤 發送匯入請求');
  console.log('📦 景點數量:', places.length);
  console.log('📦 第一個景點:', places[0]);
  
  // 🔥 後端期望的格式：{ places: [...] }
  const requestBody = { places: places };
  
  console.log('📤 完整請求體:', requestBody);
  
  const response = await axios.post(
    `${API_BASE_URL}/import/confirm`,
    requestBody  // 🔥 送出物件，不是陣列
  );
  return response;
},
  
  /**
   * 取得景點詳細資料
   */
  async getPlaceDetails(googlePlaceId) {
    const response = await axios.get(
      `${API_BASE_URL}/google/${googlePlaceId}/details`
    );
    return response;
  }
};

// ==================== 舊的命名方式（向後相容） ====================

/**
 * 🔥 更新景點 API（舊的命名）
 */
export const updatePlaceAPI = async (placeId, placeData) => {
  return placeService.updatePlace(placeId, placeData);
};

/**
 * 新增景點 API（舊的命名）
 */
export const createPlaceAPI = async (placeData) => {
  return placeService.createPlace(placeData);
};

/**
 * 刪除景點 API（舊的命名）
 */
export const deletePlaceAPI = async (placeId) => {
  return placeService.deletePlace(placeId);
};

/**
 * 取得所有景點 API（舊的命名）
 */
export const getAllPlacesAPI = async () => {
  return placeService.getAllPlaces();
};

/**
 * 取得景點 API（舊的命名）
 */
export const getPlaceByIdAPI = async (placeId) => {
  return placeService.getPlaceById(placeId);
};

// 預設匯出
export default placeService;