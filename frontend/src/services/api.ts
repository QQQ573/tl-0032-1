import axios from 'axios';
import { message } from 'antd';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      message.error('权限不足');
    } else if (error.response?.status === 409) {
      message.warning(error.response.data?.message || '数据冲突，请刷新后重试');
    } else {
      message.error(error.response?.data?.message || error.message || '请求失败');
    }
    return Promise.reject(error);
  }
);

export default api;
