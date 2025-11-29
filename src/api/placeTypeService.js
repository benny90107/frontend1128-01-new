// src/api/placeTypeService.js
import apiClient from './axios';

export const placeTypeService = {
  // 取得所有主分類
  getMainTypes() {
    return apiClient.get('/place-types/main');
  },

  // 取得指定主分類的子分類
  getSubTypes(mainTypeId) {
    return apiClient.get(`/place-types/main/${mainTypeId}/sub`);
  },

  // 取得所有分類（包含分組資訊）
  getAllTypes() {
    return apiClient.get('/place-types');
  }
};

export default placeTypeService;