import api from './api'
import type { Client, ClientFormData } from '../types'

export const clientService = {
  getAll: async (): Promise<Client[]> => {
    const response = await api.get<Client[]>('/clients')
    return response.data
  },

  getById: async (id: number): Promise<Client> => {
    const response = await api.get<Client>(`/clients/${id}`)
    return response.data
  },

  create: async (data: ClientFormData): Promise<Client> => {
    const response = await api.post<Client>('/clients', data)
    return response.data
  },

  update: async (id: number, data: ClientFormData): Promise<Client> => {
    const response = await api.put<Client>(`/clients/${id}`, data)
    return response.data
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/clients/${id}`)
  },
}
