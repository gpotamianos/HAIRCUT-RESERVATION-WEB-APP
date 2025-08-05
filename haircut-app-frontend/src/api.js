// src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',  // Άλλαξε αν χρειάζεται
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const uuid = localStorage.getItem('user_uuid');
  if (uuid) {
    config.headers['x-user-uuid'] = uuid;
  }
  return config;
});

export default api;
