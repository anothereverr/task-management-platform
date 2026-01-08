import api from './api'
import type { AuthRequest, AuthResponse } from '../types'

export const authService = {
  login: async (credentials: AuthRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getStoredUser: () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },

  getStoredToken: () => {
    return localStorage.getItem('token')
  },

  storeAuth: (response: AuthResponse) => {
    localStorage.setItem('token', response.token)
    localStorage.setItem('user', JSON.stringify({
      id: response.userId,
      email: response.email,
      fullName: response.fullName,
      role: response.role,
    }))
  },
}
