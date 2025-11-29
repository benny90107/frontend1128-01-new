import apiClient from './axios';

export const cityService = {
  // 取得所有城市
  getAllCities() {
    return apiClient.get('/cities');
  },

  // 根據 ID 取得城市
  getCityById(id) {
    return apiClient.get(`/cities/${id}`);
  },

  // 新增城市
  createCity(cityData) {
    return apiClient.post('/cities', cityData);
  },

  // 更新城市
  updateCity(id, cityData) {
    return apiClient.put(`/cities/${id}`, cityData);
  },

  // 刪除城市
  deleteCity(id) {
    return apiClient.delete(`/cities/${id}`);
  }
};