import api from './api'
import type { User, UserFormData } from '../types'

export const userService = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/users')
    return response.data
  },

  getById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`)
    return response.data
  },

  create: async (data: UserFormData): Promise<User> => {
    const response = await api.post<User>('/users', data)
    return response.data
  },

  update: async (id: number, data: UserFormData): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, data)
    return response.data
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`)
  },
}
