import axios from 'axios';

const messages = {
  401: 'Sign in is required.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  429: 'Too many requests. Try again shortly.',
};

export function createAdminApi(baseURL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api') {
  const api = axios.create({ baseURL, allowAbsoluteUrls: false, withCredentials: true, timeout: 15000 });
  api.interceptors.response.use((response) => {
    if (response.data?.success === false) throw new Error('The request could not be completed.');
    return response;
  }, (error) => {
    if (axios.isCancel(error)) throw error;
    const status = error.response?.status ?? null;
    const message = messages[status] ?? (status === null ? 'Unable to reach the server.' :
      status >= 500 ? 'The server could not complete the request.' : 'The request could not be completed.');
    throw Object.assign(new Error(message), { status });
  });
  return api;
}

export default createAdminApi();
