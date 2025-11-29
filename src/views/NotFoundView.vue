<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-purple">
    <div class="text-center">
      <h1 class="display-1 fw-bold text-primary mb-4">404</h1>
      <h2 class="h3 fw-semibold text-dark mb-3">頁面不存在</h2>
      <p class="text-muted mb-4">抱歉,您訪問的頁面不存在或已被移除</p>
      
      <div class="d-flex gap-3 justify-content-center">
        <router-link to="/login" class="btn btn-primary">
          <i class="bi bi-house me-2"></i>返回登入
        </router-link>
        <button @click="$router.back()" class="btn btn-secondary">
          <i class="bi bi-arrow-left me-2"></i>返回上一頁
        </button>
      </div>
      
      <i class="bi bi-emoji-frown text-muted mt-5" style="font-size: 8rem; opacity: 0.3;"></i>
    </div>
  </div>
</template>

<script setup>
// 404 頁面不需要額外邏輯
</script>