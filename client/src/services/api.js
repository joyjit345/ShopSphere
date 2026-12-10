
import axios from 'axios';

// ===============================
// API BASE URL
// ===============================

const API_BASE_URL = import.meta.env.VITE_API_URL
  || 'http://localhost:5000/api';

// ===============================
// AXIOS INSTANCE
// ===============================

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===============================
// AUTOMATIC JWT AUTHENTICATION
// ===============================

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shopsphere_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ===============================
// EXPORT API
// ===============================

export default API;
