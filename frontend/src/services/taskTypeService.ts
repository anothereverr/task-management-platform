import api from './api'
import type { TaskType } from '../types'

export const taskTypeService = {
  getAll: async (): Promise<TaskType[]> => {
    const response = await api.get<TaskType[]>('/task-types')
    return response.data
  },

  getById: async (id: number): Promise<TaskType> => {
    const response = await api.get<TaskType>(`/task-types/${id}`)
    return response.data
  },
}
