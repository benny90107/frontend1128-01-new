<template>
  <div class="content-area">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>載入中...</p>
    </div>

    <div v-else-if="places.length === 0" class="empty">
      <span class="icon">🏖️</span>
      <h2>沒有符合的景點</h2>
      <p>試試看其他篩選條件吧!</p>
    </div>

    <div v-else class="places-grid">
      <PlaceCard 
        v-for="place in places" 
        :key="place.placeId"
        :place="place"
        :image-src="getPlaceImage(place)"
        :city-name="getCityName(place.city)"
        :is-favorite="isFavorite(place.placeId)"
        @toggle-favorite="$emit('toggleFavorite', place)"
        @add-to-itinerary="$emit('addToItinerary', place)"
      />
    </div>
  </div>
</template>

<script setup>
import PlaceCard from './PlaceCard.vue';

defineProps({
  places: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  getPlaceImage: {
    type: Function,
    required: true
  },
  getCityName: {
    type: Function,
    required: true
  },
  isFavorite: {
    type: Function,
    required: true
  }
});

defineEmits(['toggleFavorite', 'addToItinerary']);
</script>

<style scoped>
.content-area {
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.loading, .empty {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty .icon { 
  font-size: 4rem; 
  display: block;
  margin-bottom: 1rem;
}

.places-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  padding: 20px;
}

/* 響應式設計 - 使用 grid 而非 column-count */
@media (max-width: 1400px) {
  .places-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .places-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }
}

@media (max-width: 640px) {
  .places-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .content-area {
    padding: 15px;
  }
}
</style>