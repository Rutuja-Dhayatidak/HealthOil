import axios from 'axios';
import AsyncStorage from '../utils/safeStorage';
import { config } from '../config';

const api = axios.create({
  baseURL: config.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor to add the JWT token if available
api.interceptors.request.use(
  async (axiosConfig) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token && axiosConfig.headers) {
      axiosConfig.headers.Authorization = `Bearer ${token}`;
    }
    return axiosConfig;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for general error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response?.status;
    if (status && status >= 400 && status < 500) {
      console.log('API Validation/Auth:', status, error.response?.data?.message || error.message);
    } else {
      console.error('API Error:', error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
