import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import './assets/admin.css';


// 引入 Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';

// 引入 Bootstrap JavaScript (含 Popper.js)
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// 引入 Bootstrap Icons
import 'bootstrap-icons/font/bootstrap-icons.css';

// 引入自定義樣式
import './assets/styles/custom.scss';
// ✅ 引入 SweetAlert2 CSS
import 'sweetalert2/dist/sweetalert2.min.css'

const app = createApp(App);

app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err);
  console.error('Error info:', info);
};

app.use(createPinia());
app.use(router);

app.mount('#app');
