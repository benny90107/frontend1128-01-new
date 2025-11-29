<template>
  <Navbar v-if="showNavbar" />
  <router-view />
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Navbar from '@/components/Navbar.vue';


const route = useRoute();

// 在登入/註冊頁面隱藏導航欄
const showNavbar = computed(() => {
  const hideNavRoutes = ['Home','Login', 'Register', 'ForgotPassword', 'NotFound'];
  return !hideNavRoutes.includes(route.name);
});
</script>

<style>
* { 
  margin: 0; 
  padding: 0; 
  box-sizing: border-box; 
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

#app {
  min-height: 100vh;
}

/* ============================================
   深色主題 - 套用於後台管理區域
   ============================================ */
body.dark-theme {
  background-color: #0f1419 !important;
  color: #e1e8ed !important;
}

/* 卡片 */
body.dark-theme .card {
  background-color: #1a1f26 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .card:hover {
  border-color: #3f4652 !important;
}

body.dark-theme .card-header {
  background-color: #242b33 !important;
  border-bottom-color: #2f3640 !important;
  color: #ffffff !important;
}

body.dark-theme .card-body {
  color: #e1e8ed !important;
}

/* 標題 */
body.dark-theme h1,
body.dark-theme h2,
body.dark-theme h3,
body.dark-theme h4,
body.dark-theme h5,
body.dark-theme h6 {
  color: #ffffff !important;
}

/* 灰色文字 */
body.dark-theme .text-muted {
  color: #8b98a5 !important;
}

/* 表格 */
body.dark-theme .table {
  color: #e1e8ed !important;
  background-color: transparent !important;
}

body.dark-theme .table thead th {
  background-color: #242b33 !important;
  color: #ffffff !important;
  border-color: #2f3640 !important;
}

body.dark-theme .table tbody tr {
  background-color: #1a1f26 !important;
  border-color: #2f3640 !important;
}

body.dark-theme .table tbody tr:hover {
  background-color: #2a3139 !important;
}

body.dark-theme .table td,
body.dark-theme .table th {
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .table-striped tbody tr:nth-of-type(odd) {
  background-color: rgba(255, 255, 255, 0.02) !important;
}

/* 進度條 */
body.dark-theme .progress {
  background-color: #2f3640 !important;
}

/* 按鈕 */
body.dark-theme .btn-outline-primary,
body.dark-theme .btn-outline-success,
body.dark-theme .btn-outline-info,
body.dark-theme .btn-outline-secondary,
body.dark-theme .btn-outline-warning,
body.dark-theme .btn-outline-danger {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .btn-outline-primary:hover {
  background-color: #339eea !important;
  border-color: #339eea !important;
  color: #ffffff !important;
}

body.dark-theme .btn-outline-success:hover {
  background-color: #10b981 !important;
  border-color: #10b981 !important;
  color: #ffffff !important;
}

body.dark-theme .btn-outline-info:hover {
  background-color: #3b82f6 !important;
  border-color: #3b82f6 !important;
  color: #ffffff !important;
}

body.dark-theme .btn-outline-secondary:hover {
  background-color: #6c757d !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
}

body.dark-theme .btn-light {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

/* 表單元素 */
body.dark-theme .form-control,
body.dark-theme .form-select {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .form-control:focus,
body.dark-theme .form-select:focus {
  background-color: #242b33 !important;
  border-color: #339eea !important;
  color: #e1e8ed !important;
  box-shadow: 0 0 0 0.25rem rgba(51, 158, 234, 0.25) !important;
}

body.dark-theme .form-control::placeholder {
  color: #8b98a5 !important;
}

body.dark-theme .input-group-text {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #8b98a5 !important;
}

/* 側邊欄 */
body.dark-theme .sidebar {
  background-color: #1a1f26 !important;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.3) !important;
  border-right-color: #2f3640 !important;
}

body.dark-theme .sidebar .nav-link {
  color: #8b98a5 !important;
}

body.dark-theme .sidebar .nav-link:hover {
  background-color: rgba(51, 158, 234, 0.15) !important;
  color: #339eea !important;
}

body.dark-theme .sidebar .nav-link.active {
  color: white !important;
}

body.dark-theme .sidebar .sidebar-heading {
  color: #8b98a5 !important;
}

body.dark-theme .sidebar hr {
  border-color: #2f3640 !important;
}

/* 導航欄 */
body.dark-theme .navbar {
  background-color: #1a1f26 !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3) !important;
}

body.dark-theme .navbar .navbar-brand,
body.dark-theme .navbar .nav-link {
  color: #e1e8ed !important;
}

body.dark-theme .navbar-toggler {
  border-color: #2f3640 !important;
}

/* Modal */
body.dark-theme .modal-content {
  background-color: #1a1f26 !important;
  border-color: #2f3640 !important;
}

body.dark-theme .modal-header {
  background: linear-gradient(135deg, rgba(51, 158, 234, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%) !important;
  border-bottom-color: #2f3640 !important;
}

body.dark-theme .modal-title {
  color: #ffffff !important;
}

body.dark-theme .modal-body {
  color: #e1e8ed !important;
}

body.dark-theme .modal-footer {
  border-top-color: #2f3640 !important;
}

body.dark-theme .btn-close {
  filter: invert(1) !important;
}

/* 下拉選單 */
body.dark-theme .dropdown-menu {
  background-color: #1a1f26 !important;
  border-color: #2f3640 !important;
}

body.dark-theme .dropdown-item {
  color: #e1e8ed !important;
}

body.dark-theme .dropdown-item:hover {
  background-color: #2a3139 !important;
  color: #339eea !important;
}

body.dark-theme .dropdown-divider {
  border-color: #2f3640 !important;
}

/* 圖標背景 */
body.dark-theme .bg-primary.bg-opacity-10,
body.dark-theme .bg-success.bg-opacity-10,
body.dark-theme .bg-warning.bg-opacity-10,
body.dark-theme .bg-info.bg-opacity-10,
body.dark-theme .bg-danger.bg-opacity-10 {
  background-color: rgba(255, 255, 255, 0.05) !important;
}

/* 警告框 */
body.dark-theme .alert.alert-success {
  background-color: #d1fae5 !important;
  color: #065f46 !important;
  border-color: #10b981 !important;
}

body.dark-theme .alert.alert-success * {
  color: #065f46 !important;
}

body.dark-theme .alert.alert-danger {
  background-color: #fee2e2 !important;
  color: #991b1b !important;
  border-color: #ef4444 !important;
}

body.dark-theme .alert.alert-danger * {
  color: #991b1b !important;
}

body.dark-theme .alert.alert-warning {
  background-color: #fef3c7 !important;
  color: #92400e !important;
  border-color: #f59e0b !important;
}

body.dark-theme .alert.alert-warning * {
  color: #92400e !important;
}

body.dark-theme .alert.alert-info {
  background-color: #dbeafe !important;
  color: #1e40af !important;
  border-color: #3b82f6 !important;
}

body.dark-theme .alert.alert-info * {
  color: #1e40af !important;
}

/* 分頁 */
body.dark-theme .pagination .page-link {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .pagination .page-link:hover {
  background-color: #339eea !important;
  color: white !important;
  border-color: #339eea !important;
}

body.dark-theme .pagination .page-item.active .page-link {
  background-color: #339eea !important;
  border-color: #339eea !important;
}

body.dark-theme .pagination .page-item.disabled .page-link {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #8b98a5 !important;
}

/* 徽章 */
body.dark-theme .badge.bg-light {
  background-color: #242b33 !important;
  color: #e1e8ed !important;
}

body.dark-theme .badge.bg-secondary {
  background-color: #4a5568 !important;
}

/* 載入器 */
body.dark-theme .spinner-border {
  color: #339eea !important;
}

/* 空狀態 */
body.dark-theme .empty-state {
  color: #8b98a5 !important;
}

/* 滾動條 */
body.dark-theme ::-webkit-scrollbar-track {
  background: #242b33 !important;
}

body.dark-theme ::-webkit-scrollbar-thumb {
  background: #3f4652 !important;
}

body.dark-theme ::-webkit-scrollbar-thumb:hover {
  background: #4f5662 !important;
}

/* 統計卡片 */
body.dark-theme .stat-card {
  background-color: #1a1f26 !important;
  border-color: #2f3640 !important;
}

/* 輸入組 */
body.dark-theme .input-group .form-control,
body.dark-theme .input-group .form-select {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

/* 其他元素 */
body.dark-theme .border {
  border-color: #2f3640 !important;
}

body.dark-theme .bg-light {
  background-color: #242b33 !important;
}

body.dark-theme .text-dark {
  color: #e1e8ed !important;
}

body.dark-theme .bg-white {
  background-color: #1a1f26 !important;
}

/* 修正表格白色背景問題 */
body.dark-theme table {
  background-color: transparent !important;
}

body.dark-theme tbody,
body.dark-theme thead,
body.dark-theme tfoot {
  background-color: transparent !important;
}

body.dark-theme tr {
  background-color: #1a1f26 !important;
}

body.dark-theme tr:hover {
  background-color: #2a3139 !important;
}

body.dark-theme td,
body.dark-theme th {
  background-color: transparent !important;
}

/* 修正卡片內部可能的白色區域 */
body.dark-theme .card *:not(.badge):not(.btn):not(.progress-bar):not(i) {
  background-color: transparent;
}

body.dark-theme .table-responsive {
  background-color: transparent !important;
}

/* 確保所有白色背景都變成深色 */
body.dark-theme [class*="bg-white"],
body.dark-theme .bg-body {
  background-color: #1a1f26 !important;
}

/* ============================================
   SweetAlert2 深色主題
   ============================================ */
body.dark-theme .swal2-popup {
  background-color: #1a1f26 !important;
  color: #e1e8ed !important;
  border: 1px solid #2f3640 !important;
}

body.dark-theme .swal2-title {
  color: #ffffff !important;
}

body.dark-theme .swal2-html-container,
body.dark-theme .swal2-content {
  color: #e1e8ed !important;
}

body.dark-theme .swal2-icon.swal2-success [class^='swal2-success-line'] {
  background-color: #10b981 !important;
}

body.dark-theme .swal2-icon.swal2-success .swal2-success-ring {
  border-color: rgba(16, 185, 129, 0.3) !important;
}

body.dark-theme .swal2-icon.swal2-error [class^='swal2-x-mark-line'] {
  background-color: #ef4444 !important;
}

body.dark-theme .swal2-icon.swal2-warning {
  border-color: #f59e0b !important;
  color: #f59e0b !important;
}

body.dark-theme .swal2-icon.swal2-info {
  border-color: #3b82f6 !important;
  color: #3b82f6 !important;
}

body.dark-theme .swal2-icon.swal2-question {
  border-color: #8b98a5 !important;
  color: #8b98a5 !important;
}

body.dark-theme .swal2-styled.swal2-confirm {
  background-color: #339eea !important;
  border: none !important;
}

body.dark-theme .swal2-styled.swal2-cancel {
  background-color: #6c757d !important;
  border: none !important;
}

body.dark-theme .swal2-styled.swal2-deny {
  background-color: #ef4444 !important;
  border: none !important;
}

body.dark-theme .swal2-close {
  color: #8b98a5 !important;
}

body.dark-theme .swal2-close:hover {
  color: #ffffff !important;
}

/* SweetAlert2 輸入框 */
body.dark-theme .swal2-input,
body.dark-theme .swal2-textarea {
  background-color: #242b33 !important;
  border-color: #2f3640 !important;
  color: #e1e8ed !important;
}

body.dark-theme .swal2-input:focus,
body.dark-theme .swal2-textarea:focus {
  border-color: #339eea !important;
  box-shadow: 0 0 0 0.25rem rgba(51, 158, 234, 0.25) !important;
}

/* SweetAlert2 Footer */
body.dark-theme .swal2-footer {
  border-top-color: #2f3640 !important;
  color: #8b98a5 !important;
}

/* SweetAlert2 Progress steps */
body.dark-theme .swal2-progress-steps .swal2-progress-step {
  background-color: #339eea !important;
}

body.dark-theme .swal2-progress-steps .swal2-progress-step-line {
  background-color: #2f3640 !important;
}

/* SweetAlert2 Timer progress bar */
body.dark-theme .swal2-timer-progress-bar {
  background-color: #339eea !important;
}

/* SweetAlert2 Validation message */
body.dark-theme .swal2-validation-message {
  background-color: #242b33 !important;
  color: #ef4444 !important;
  border-color: #2f3640 !important;
}

</style>