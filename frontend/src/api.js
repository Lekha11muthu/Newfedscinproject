import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  }),
  register: (userData) => api.post('/auth/register', userData),
};

export const trainingApi = {
  simulateRound: () => api.post('/training/simulate-round'),
  getStatus: () => api.get('/training/status'),
};

export const predictionApi = {
  getPredictions: () => api.post('/prediction/predict'),
  getGraphData: () => api.get('/prediction/graph-data'),
};
