import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'
import { kpiService } from '../services/kpiService'
import { userService } from '../services/userService'
import KPISummaryCard from '../components/KPISummaryCard'

export default function ReportsPage() {
  const { user } = useAuth()
  const today = new Date()
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1)
  const [selectedUserId, setSelectedUserId] = useState<number>(user?.id || 0)

  const isAdmin = user?.role === 'ADMIN'

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: userService.getAll,
    enabled: isAdmin,
  })

  const { data: kpis, isLoading } = useQuery({
    queryKey: ['kpis', selectedUserId, selectedYear, selectedMonth],
    queryFn: () => kpiService.getMonthlyKPIs(selectedUserId, selectedYear, selectedMonth),
    enabled: !!selectedUserId,
  })

  const { data: allKpis, isLoading: loadingAllKpis } = useQuery({
    queryKey: ['allKpis', selectedYear, selectedMonth],
    queryFn: () => kpiService.getAllUsersMonthlyKPIs(selectedYear, selectedMonth),
    enabled: isAdmin,
  })

  const years = Array.from({ length: 5 }, (_, i) => today.getFullYear() - i)
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: format(new Date(2024, i, 1), 'MMMM', { locale: es }),
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reportes y KPIs</h1>

      {/* Filtros */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="label">Año</label>
            <select
              className="input w-32"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Mes</label>
            <select
              className="input w-40"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
            >
              {months.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          {isAdmin && users && (
            <div>
              <label className="label">Usuario</label>
              <select
                className="input w-48"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(Number(e.target.value))}
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.firstName} {u.lastName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* KPIs individuales */}
      {isLoading ? (
        <div className="text-center py-8">Cargando KPIs...</div>
      ) : kpis ? (
        <KPISummaryCard kpis={kpis} />
      ) : (
        <div className="text-center py-8 text-gray-500">
          No hay datos para el período seleccionado
        </div>
      )}

      {/* Resumen de todos los usuarios (solo admin) */}
      {isAdmin && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Resumen del equipo</h2>
          {loadingAllKpis ? (
            <p>Cargando...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="th">Usuario</th>
                    <th className="th">Total horas</th>
                    <th className="th">Completadas</th>
                    <th className="th">Planificadas</th>
                    <th className="th">Cumplimiento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {allKpis?.map((k) => (
                    <tr key={k.userId} className="hover:bg-gray-50">
                      <td className="td font-medium">{k.userName}</td>
                      <td className="td">{k.totalHours?.toFixed(1)}h</td>
                      <td className="td text-green-600">
                        {k.completedHours?.toFixed(1)}h
                      </td>
                      <td className="td text-yellow-600">
                        {k.plannedHours?.toFixed(1)}h
                      </td>
                      <td className="td">
                        <span
                          className={`px-2 py-1 rounded text-sm ${
                            (k.planningCompliance?.tasksCompliancePercentage || 0) >= 80
                              ? 'bg-green-100 text-green-700'
                              : (k.planningCompliance?.tasksCompliancePercentage || 0) >= 50
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {k.planningCompliance?.tasksCompliancePercentage?.toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
