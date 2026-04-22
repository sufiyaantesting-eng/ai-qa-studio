import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Projects API
export const projectsApi = {
  getAll: () => apiClient.get('/projects'),
  getById: (id: string) => apiClient.get(`/projects/${id}`),
  create: (data: any) => apiClient.post('/projects', data),
  update: (id: string, data: any) => apiClient.put(`/projects/${id}`, data),
  delete: (id: string) => apiClient.delete(`/projects/${id}`),
};

// Requirements API
export const requirementsApi = {
  getByProject: (projectId: string) => apiClient.get(`/requirements/project/${projectId}`),
  getById: (id: string) => apiClient.get(`/requirements/${id}`),
  create: (data: any) => apiClient.post('/requirements', data),
  update: (id: string, data: any) => apiClient.put(`/requirements/${id}`, data),
  delete: (id: string) => apiClient.delete(`/requirements/${id}`),
};

// Test Cases API
export const testCasesApi = {
  getByProject: (projectId: string) => apiClient.get(`/test-cases/project/${projectId}`),
  getById: (id: string) => apiClient.get(`/test-cases/${id}`),
  create: (data: any) => apiClient.post('/test-cases', data),
  update: (id: string, data: any) => apiClient.put(`/test-cases/${id}`, data),
  delete: (id: string) => apiClient.delete(`/test-cases/${id}`),
};

// Clarifications API
export const clarificationsApi = {
  getByProject: (projectId: string) => apiClient.get(`/clarifications/project/${projectId}`),
  getById: (id: string) => apiClient.get(`/clarifications/${id}`),
  create: (data: any) => apiClient.post('/clarifications', data),
  update: (id: string, data: any) => apiClient.put(`/clarifications/${id}`, data),
  answer: (id: string, answer: string) => apiClient.patch(`/clarifications/${id}/answer`, answer),
  delete: (id: string) => apiClient.delete(`/clarifications/${id}`),
};

// Auth API
export const authApi = {
  login: (email: string, password: string) => 
    apiClient.post('/auth/login', { email, password }),
  register: (email: string, password: string) => 
    apiClient.post('/auth/register', { email, password }),
  refresh: (refreshToken: string) => 
    apiClient.post('/auth/refresh', refreshToken),
};
