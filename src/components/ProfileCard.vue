<template>
  <div class="card shadow-sm p-4">
    <div class="d-flex align-items-center gap-4 mb-4">
      <div class="position-relative">
        
        <div
          v-if="!user.profilePhotoUrl || user.profilePhotoUrl === 'Default profile photo url'"
          class="d-flex align-items-center justify-content-center text-white fw-bold user-avatar-default"
          style="background: linear-gradient(135deg, #a78bfa 0%, #f472b6 100%); width: 96px; height: 96px; border-radius: 50%; font-size: 2rem;"
        >
          {{ user.userName?.charAt(0).toUpperCase() }}
        </div>
        
        <img
          v-else
          :src="user.profilePhotoUrl"
          :alt="user.userName"
          class="rounded-circle object-fit-cover"
          style="width: 96px; height: 96px;"
        />
        
        <label class="position-absolute bottom-0 end-0 btn btn-primary rounded-circle p-1 cursor-pointer shadow-sm">
          <svg class="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 1.25rem; height: 1.25rem;">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <input
            type="file"
            accept="image/*"
            class="d-none"
            @change="handleFileUpload"
          />
        </label>
      </div>
      
      <div class="flex-grow-1">
        <h2 class="h4 fw-bold text-dark mb-1">{{ user.userName }}</h2>
        <p class="text-muted mb-2">{{ user.email }}</p>
        
        <div class="mt-2 d-flex align-items-center gap-2">
          
          <span
            v-if="user.twoFaEnabled"
            class="badge bg-success-subtle text-success border border-success-subtle rounded-pill small"
          >
            <svg class="align-text-bottom me-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 1rem; height: 1rem;">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            2FA 已啟用
          </span>
          
          <span v-if="user.lastLogin" class="small text-muted">
            上次登入: {{ formatDate(user.lastLogin) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  user: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['uploadPhoto']);

const handleFileUpload = (e) => {
  const file = e.target.files[0];
  if (file) {
    emit('uploadPhoto', file);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>