<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gray-100">
    <div class="text-center p-5 bg-white rounded-lg shadow-lg">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <h2 class="mt-3 text-lg font-semibold text-gray-700">正在處理登入...</h2>
      <p class="text-sm text-gray-500">請稍候，我們正在為您設定帳號。</p>
    </div>
  </div>
</template>

<script>
import { onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/store/userStore'; 

export default {
  setup() {
    const router = useRouter();
    const route = useRoute();
    const userStore = useUserStore();

    onMounted(async () => {
      // 假設後端成功登入後，會重定向回 /oauth-callback?token=YOUR_JWT
      const token = route.query.token;

      if (token) {
        try {
          // 💥 關鍵修改：使用 await 呼叫 setToken。
          // setToken 內部會處理設置 Token、儲存到 LocalStorage、並呼叫 fetchProfile。
          await userStore.setToken(token);
          
          // 💥 移除重複的 fetchProfile 呼叫。
          // 註解掉：// await userStore.fetchProfile();
          
          // 成功後導向個人資料頁
          router.push('/profile');

        } catch (error) {
          // setToken 內部失敗時會拋出錯誤，並執行登出。
          console.error('OAuth 登入回調處理失敗:', error);
          // 失敗後導回登入頁
          router.push({ path: '/login', query: { error: '第三方登入失敗' } });
        }
      } else {
        // URL 中沒有 Token (可能是後端失敗了)
        console.error('OAuth 回調 URL 中缺少 Token');
        router.push({ path: '/login', query: { error: 'OAuth 授權流程異常' } });
      }
    });

    return {};
  }
}
</script>

<style scoped>
/* 這裡可以加入一些簡單的 CSS 樣式讓畫面更美觀 */
.bg-gray-100 {
  background-color: #f7f7f7;
}
.rounded-lg {
  border-radius: 0.5rem;
}
.shadow-lg {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
</style>