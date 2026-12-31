import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 90000,
  headers: { 'Content-Type': 'application/json' },
});

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 2000;

// The backend sleeps when idle. While it wakes up, requests can time out, fail
// to connect, or get a gateway error from the proxy in front of it.
const isWakeUpError = (error) =>
  !axios.isCancel(error) &&
  (!error.response || [502, 503, 504].includes(error.response.status));

api.interceptors.response.use(undefined, async (error) => {
  const { config } = error;
  const retryCount = config?.retryCount ?? 0;
  if (!config || retryCount >= MAX_RETRIES || !isWakeUpError(error)) throw error;

  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  return api.request({ ...config, retryCount: retryCount + 1 });
});

export const getHealth = () => api.get('/health');

export const getStatistics = () => api.get('/statistics');

export const getLocations = () => api.get('/locations');

export const predictTraffic = (payload) => api.post('/predict', payload);

export const getTrafficByHour = () => api.get('/traffic-by-hour');

export const getTrafficByDay = () => api.get('/traffic-by-day');

export const getCongestionByArea = () => api.get('/congestion-by-area');

export const getVisualizationData = () => api.get('/visualization-data');

export const getPredictionHistory = () => api.get('/prediction-history');

export default api;
