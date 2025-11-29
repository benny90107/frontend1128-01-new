<script setup>
import { ref, watch, computed } from 'vue'
import favoritesAPI from '@/api/favorites' 

// ==================== 修正重點 1: 定義正確的 Props ====================
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  // 接收來自 useFavorites 的整包物件
  placeToAdd: { 
    type: Object, 
    default: null 
  },
  // 接收來自 useFavorites 的資料夾列表
  availableFolders: { 
    type: Array, 
    default: () => [] 
  },
  // 接收使用者 ID
  currentUserId: {
    type: Number,
    default: null
  }
})

// ==================== 修正重點 2: 定義正確的 Emits ====================
// 包含 Home.vue 綁定的 'add-to-folder'
const emit = defineEmits(['close', 'success', 'add-to-folder'])

// ==================== 基礎狀態 ====================
const newFolderName = ref('')
const loadingFolders = ref(false) // 資料夾改由 props 傳入，這裡主要控制 UI 狀態

// 模態框關閉函式
const closeModal = () => {
  newFolderName.value = ''
  emit('close')
}

// ==================== 新增景點至資料夾邏輯 ====================
const handleAddPlace = async (folderObj) => {
  const folderId = folderObj.id || null
  const folderName = (folderObj.name || '').trim()

  if (!folderId && !folderName) return alert('請選擇或輸入資料夾名稱')
  
  // 這裡我們選擇將事件「往上拋」給 Home.vue/useFavorites 處理，
  // 這樣邏輯才統一。或者您也可以在這裡呼叫 API，看您的決定。
  // 為了配合 Home.vue 的 @add-to-folder="addPlaceToFolder"，我們這裡用 emit
  
  emit('add-to-folder', folderId, folderName)
  
  // 註：原本這裡直接呼叫 favoritesAPI 的邏輯可以移除或保留作為備案
  // 如果您希望由 useFavorites 統一處理，這裡只要 emit 就好。
}

// Enter 鍵觸發新增資料夾
const handleEnterKey = (event) => {
    if (event.key === 'Enter') {
        handleAddPlace({ name: newFolderName.value })
    }
}
</script>

<template>
<teleport to="body">
    <div v-if="show" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>新增至珍藏</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>

        <div class="modal-body folder-selection">
            <div v-if="availableFolders.length > 0" class="folder-list">
              <button
                v-for="folder in availableFolders"
                :key="folder.id"
                class="folder-btn"
                @click="handleAddPlace(folder)" 
              >
                {{ folder.name }}
              </button>
            </div>
            <div v-else class="empty-state">
                <p>尚未建立其他珍藏資料夾。</p>
            </div>

          <div class="new-folder-input">
            <input
              v-model="newFolderName"
              placeholder="新增珍藏資料夾"
              @keyup="handleEnterKey"
            />
            <button @click="handleAddPlace({ name: newFolderName })" class="confirm-btn">
              新增
            </button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
/* 樣式保持不變 */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000; }
.modal-content { background: white; border-radius: 16px; width: 90%; max-width: 420px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); overflow: hidden; animation: modalPop 0.25s ease-out; }
@keyframes modalPop { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.modal-header { padding: 1.5rem 1.5rem 1rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; }
.modal-header h3 { margin: 0; font-size: 1.3rem; color: #2c3e50; }
.close-btn { background: none; border: none; font-size: 1.8rem; cursor: pointer; color: #999; }
.folder-selection { padding: 1.5rem; }
.folder-selection .folder-list { display: flex; flex-direction: column; gap: 0.7rem; max-height: 300px; overflow-y: auto; margin-bottom: 1.5rem; }
.folder-btn { padding: 0.9rem 1.2rem; background: #f8f9fa; border: 1px solid #ddd; border-radius: 12px; text-align: left; cursor: pointer; transition: all 0.2s; }
.folder-btn:hover { background: #3498db; color: white; border-color: #3498db; }
.new-folder-input { display: flex; gap: 0.7rem; }
.new-folder-input input { flex: 1; padding: 0.9rem; border: 1px solid #ddd; border-radius: 12px; font-size: 1rem; }
.confirm-btn { padding: 0 1.2rem; background: #3498db; color: white; border: none; border-radius: 12px; font-weight: bold; cursor: pointer; }
.loading-state, .empty-state { text-align: center; padding: 2rem 0; color: #95a5a6; font-size: 1rem; }
</style>