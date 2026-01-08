import api from './api'
import type { Project, ProjectFormData } from '../types'

export const projectService = {
  getAll: async (): Promise<Project[]> => {
    const response = await api.get<Project[]>('/projects')
    return response.data
  },

  getByClientId: async (clientId: number): Promise<Project[]> => {
    const response = await api.get<Project[]>(`/projects/client/${clientId}`)
    return response.data
  },

  getById: async (id: number): Promise<Project> => {
    const response = await api.get<Project>(`/projects/${id}`)
    return response.data
  },

  create: async (data: ProjectFormData): Promise<Project> => {
    const response = await api.post<Project>('/projects', data)
    return response.data
  },

  update: async (id: number, data: ProjectFormData): Promise<Project> => {
    const response = await api.put<Project>(`/projects/${id}`, data)
    return response.data
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`)
  },
}
