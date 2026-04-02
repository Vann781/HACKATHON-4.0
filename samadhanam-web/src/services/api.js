import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('samadhanam-auth')
    if (token) {
      try {
        const { state } = JSON.parse(token)
        if (state?.accessToken) {
          config.headers.Authorization = `Bearer ${state.accessToken}`
        }
      } catch (e) {
        console.error('Failed to parse token')
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const token = localStorage.getItem('samadhanam-auth')
        if (token) {
          const { state } = JSON.parse(token)
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken: state?.refreshToken,
          })
          
          const newToken = response.data.data.accessToken
          localStorage.setItem(
            'samadhanam-auth',
            JSON.stringify({
              state: {
                ...state,
                accessToken: newToken,
              },
            })
          )
          
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        localStorage.removeItem('samadhanam-auth')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }
    
    return Promise.reject(error)
  }
)

export const authAPI = {
  requestOtp: (phone) => api.post('/auth/request-otp', { phone }),
  verifyOtp: (phone, otp, name, email) => 
    api.post('/auth/verify-otp', { phone, otp, name, email }),
  refreshToken: (refreshToken) => 
    api.post('/auth/refresh-token', { refreshToken }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
}

export const complaintAPI = {
  submit: (formData) => 
    api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getById: (id) => api.get(`/complaints/${id}`),
  getMy: (params) => api.get('/complaints/my', { params }),
  updateStatus: (id, data) => api.patch(`/complaints/${id}/status`, data),
  assign: (id, assignedTo) => api.patch(`/complaints/${id}/assign`, { assignedTo }),
  getDashboard: (params) => api.get('/complaints/dashboard', { params }),
}

export const escalationAPI = {
  escalate: (id, reason, notes) => 
    api.post(`/escalations/${id}`, { reason, notes }),
  getHistory: (id) => api.get(`/escalations/${id}/history`),
  manualEscalate: (id, toLevel, reason) => 
    api.patch(`/escalations/${id}`, { toLevel, reason }),
}

export const analyticsAPI = {
  getHeatmap: (params) => api.get('/analytics/heatmap', { params }),
  getDistrict: (id) => api.get(`/analytics/district/${id}`),
  getTrends: (params) => api.get('/analytics/trends', { params }),
  getPredictions: (params) => api.get('/analytics/predictions', { params }),
  getStats: () => api.get('/analytics/stats'),
  exportData: (params) => api.get('/analytics/export', { params }),
}

export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  banUser: (id) => api.patch(`/admin/users/${id}/ban`),
  getSlaConfigs: () => api.get('/admin/sla'),
  updateSla: (data) => api.put('/admin/sla', data),
  getStats: () => api.get('/admin/stats'),
}

export const openDataAPI = {
  getComplaints: (params) => api.get('/open-data/complaints', { params }),
  getStats: () => api.get('/open-data/stats'),
}

export default api
