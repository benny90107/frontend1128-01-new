// 📁 src/utils/alert.js
import Swal from 'sweetalert2';

// 🎨 自訂主題配置
const defaultConfig = {
  customClass: {
    confirmButton: 'btn btn-primary mx-2',
    cancelButton: 'btn btn-secondary mx-2'
  },
  buttonsStyling: false,
  confirmButtonText: '確定',
  cancelButtonText: '取消'
};

// ✅ 成功提示
export const showSuccess = (message, title = '成功') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'success',
    confirmButtonText: '知道了',
    customClass: {
      confirmButton: 'btn btn-success'
    },
    buttonsStyling: false,
    timer: 2000,
    timerProgressBar: true
  });
};

// ❌ 錯誤提示
export const showError = (message, title = '錯誤') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'error',
    confirmButtonText: '知道了',
    customClass: {
      confirmButton: 'btn btn-danger'
    },
    buttonsStyling: false
  });
};

// ⚠️ 警告提示
export const showWarning = (message, title = '警告') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'warning',
    confirmButtonText: '知道了',
    customClass: {
      confirmButton: 'btn btn-warning'
    },
    buttonsStyling: false
  });
};

// ℹ️ 資訊提示
export const showInfo = (message, title = '提示') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'info',
    confirmButtonText: '知道了',
    customClass: {
      confirmButton: 'btn btn-info'
    },
    buttonsStyling: false
  });
};

// 🔔 確認對話框
export const showConfirm = (message, title = '確認操作') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    customClass: {
      confirmButton: 'btn btn-primary mx-2',
      cancelButton: 'btn btn-secondary mx-2'
    },
    buttonsStyling: false,
    reverseButtons: true
  });
};

// 🗑️ 刪除確認
export const showDeleteConfirm = (message = '此操作無法復原!') => {
  return Swal.fire({
    title: '確定要刪除嗎?',
    text: message,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '確定刪除',
    cancelButtonText: '取消',
    customClass: {
      confirmButton: 'btn btn-danger mx-2',
      cancelButton: 'btn btn-secondary mx-2'
    },
    buttonsStyling: false,
    reverseButtons: true
  });
};

// 🚪 登出確認
export const showLogoutConfirm = () => {
  return Swal.fire({
    title: '確定要登出嗎?',
    text: '您需要重新登入才能繼續使用',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: '確定登出',
    cancelButtonText: '取消',
    customClass: {
      confirmButton: 'btn btn-danger mx-2',
      cancelButton: 'btn btn-secondary mx-2'
    },
    buttonsStyling: false,
    reverseButtons: true
  });
};

// 📝 輸入對話框
export const showInput = (title, placeholder = '請輸入...', inputType = 'text') => {
  return Swal.fire({
    title: title,
    input: inputType,
    inputPlaceholder: placeholder,
    showCancelButton: true,
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    customClass: {
      confirmButton: 'btn btn-primary mx-2',
      cancelButton: 'btn btn-secondary mx-2'
    },
    buttonsStyling: false,
    inputValidator: (value) => {
      if (!value) {
        return '請輸入內容!';
      }
    }
  });
};

// 🎉 Loading 提示
export const showLoading = (message = '處理中...') => {
  Swal.fire({
    title: message,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });
};

// 關閉 Loading
export const closeLoading = () => {
  Swal.close();
};

// 🎊 Toast 輕量提示
export const showToast = (message, icon = 'success', position = 'top-end') => {
  const Toast = Swal.mixin({
    toast: true,
    position: position,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
  });

  return Toast.fire({
    icon: icon,
    title: message
  });
};

// 預設導出
export default {
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showConfirm,
  showDeleteConfirm,
  showLogoutConfirm,
  showInput,
  showLoading,
  closeLoading,
  showToast
};