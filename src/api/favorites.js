// api/favorites.js
import apiClient from '@/api/axios';

export default {
  // 取得使用者的收藏
  getUserFavorites(userId) {
    return apiClient.get(`/favorites/${userId}`);
  },

  // 新增景點至資料夾
  addPlaceToFolder(userId, placeId, folderId, folderName, placeInsertId) {
    return apiClient.post('/favorites/add', {
      userId,
      placeId,
      folderId,
      folderName,
      placeInsertId
    });
  },

  // 刪除收藏
  deleteFavorite(userId, placeId) {
    return apiClient.delete(`/favorites/${userId}/place/${placeId}`);
  }
};