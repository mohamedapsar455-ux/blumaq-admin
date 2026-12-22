import axios from 'axios';
import useCartStore from '@/stores/cartStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 8000,
});

// Keep the browser cart in sync when the server confirms a completed payment attempt.
api.interceptors.response.use(response => {
  const isPaymentResult = /\/customer\/payment\/razorpay\/(?:failure|verify|status)$/.test(response.config?.url || '');
  const paymentStatus = response.data?.data?.paymentStatus;
  if (isPaymentResult && ['paid', 'failed', 'cancelled'].includes(paymentStatus)) {
    useCartStore.getState().clearCart();
  }
  return response;
}, async error => {
  const config = error.config;
  const transient = ['ECONNABORTED', 'ETIMEDOUT', 'ERR_NETWORK'].includes(error.code)
    || [502, 503, 504].includes(error.response?.status);
  if (!transient || config?.method !== 'get' || config.retried || config.signal?.aborted
    || !/^\/(homepage|categories|products(?:\/[^?]*)?)$/.test(config.url)) {
    throw error;
  }
  return api.request({ ...config, retried: true, timeout: 20000 });
});

export default api;
