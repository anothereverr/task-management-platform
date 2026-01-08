import api from './api'
import type { KPIResponse } from '../types'

export const kpiService = {
  getMonthlyKPIs: async (
    userId: number,
    year: number,
    month: number
  ): Promise<KPIResponse> => {
    const response = await api.get<KPIResponse>('/kpis/monthly', {
      params: { userId, year, month },
    })
    return response.data
  },

  getAllUsersMonthlyKPIs: async (
    year: number,
    month: number
  ): Promise<KPIResponse[]> => {
    const response = await api.get<KPIResponse[]>('/kpis/monthly/all', {
      params: { year, month },
    })
    return response.data
  },
}
