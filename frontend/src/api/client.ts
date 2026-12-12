
import axios from 'axios';

// Use the deployed Render backend in production.
// Fall back to the local Django server during development.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach access token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agrisense_access_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired access tokens
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('agrisense_refresh_token');

      if (refreshToken) {
        try {
          const response = await axios.post(
            `${API_BASE_URL}/auth/token/refresh/`,
            {
              refresh: refreshToken,
            }
          );

          const newAccessToken = response.data.access;

          localStorage.setItem(
            'agrisense_access_token',
            newAccessToken
          );

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return apiClient(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('agrisense_access_token');
          localStorage.removeItem('agrisense_refresh_token');
          localStorage.removeItem('agrisense_user');

          window.location.href = '/login';

          return Promise.reject(refreshError);
        }
      }

      localStorage.removeItem('agrisense_access_token');
      localStorage.removeItem('agrisense_refresh_token');
      localStorage.removeItem('agrisense_user');

      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// Compatibility exports for existing pages
export const api = apiClient;
export default apiClient;
