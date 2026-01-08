import api from './api'
import type { Task, TaskFormData } from '../types'

export const taskService = {
  getByUserAndDateRange: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/tasks/user/${userId}`, {
      params: { startDate, endDate },
    })
    return response.data
  },

  getByUserAndDate: async (userId: number, date: string): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/tasks/user/${userId}/date/${date}`)
    return response.data
  },

  getById: async (id: number): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}`)
    return response.data
  },

  create: async (data: TaskFormData): Promise<Task> => {
    const response = await api.post<Task>('/tasks', data)
    return response.data
  },

  update: async (id: number, data: TaskFormData): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`)
  },
}
