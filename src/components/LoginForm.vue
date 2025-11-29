<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- 帳號 -->
    <div>
      <label class="block text-gray-700 font-medium mb-2">帳號</label>
      <input
        v-model="form.account"
        type="text"
        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        required
      />
    </div>
    
    <!-- 密碼 -->
    <div>
      <label class="block text-gray-700 font-medium mb-2">密碼</label>
      <div class="relative">
        <input
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />
        <button
          type="button"
          @click="showPassword = !showPassword"
          class="absolute right-3 top-3 text-gray-500"
        >
          <svg v-if="showPassword" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
          </svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 2FA 驗證碼 (如果需要) -->
    <div v-if="require2FA">
      <label class="block text-gray-700 font-medium mb-2">雙因素驗證碼</label>
      <input
        v-model="form.twoFaCode"
        type="text"
        maxlength="6"
        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-center text-2xl tracking-widest"
        placeholder="000000"
      />
    </div>
    
    <!-- 提交按鈕 -->
    <button
      type="submit"
      :disabled="loading"
      class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50"
    >
      {{ loading ? '登入中...' : '登入' }}
    </button>
  </form>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  loading: Boolean,
  require2FA: Boolean
});

const emit = defineEmits(['submit']);

const form = ref({
  account: '',
  password: '',
  twoFaCode: ''
});

const showPassword = ref(false);

const handleSubmit = () => {
  emit('submit', form.value);
};
</script>