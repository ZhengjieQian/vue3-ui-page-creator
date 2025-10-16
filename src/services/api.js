import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      window.location.reload()
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile')
}

// Templates API
export const templatesAPI = {
  saveTemplate: (templateData) => api.post('/templates', templateData),
  getMyTemplates: () => api.get('/templates/my'),
  getPublicTemplates: (params = {}) => api.get('/templates/public', { params }),
  getTemplate: (id) => api.get(`/templates/${id}`),
  updateTemplate: (id, templateData) => api.put(`/templates/${id}`, templateData),
  deleteTemplate: (id) => api.delete(`/templates/${id}`),
  generateHTML: (components) => api.post('/templates/generate-html', { components })
}

// Categories API
export const categoriesAPI = {
  getCategories: () => api.get('/categories')
}

export default api
