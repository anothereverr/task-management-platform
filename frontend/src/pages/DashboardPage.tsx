import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'
import { kpiService } from '../services/kpiService'
import { taskService } from '../services/taskService'
import KPISummaryCard from '../components/KPISummaryCard'

export default function DashboardPage() {
  const { user } = useAuth()
  const today = new Date()

  const { data: todayTasks, isLoading: loadingTasks } = useQuery({
    queryKey: ['todayTasks', user?.id],
    queryFn: () =>
      taskService.getByUserAndDate(user!.id, format(today, 'yyyy-MM-dd')),
    enabled: !!user,
  })

  const { data: kpis, isLoading: loadingKpis } = useQuery({
    queryKey: ['monthlyKpis', user?.id, today.getFullYear(), today.getMonth() + 1],
    queryFn: () =>
      kpiService.getMonthlyKPIs(user!.id, today.getFullYear(), today.getMonth() + 1),
    enabled: !!user,
  })

  const todayHours = todayTasks?.reduce((sum, task) => sum + task.hours, 0) || 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bienvenido, {user?.fullName}
        </h1>
        <p className="text-gray-600">
          {format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      {/* Resumen rápido */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-gray-500">Horas hoy</p>
          <p className="text-3xl font-bold text-primary-600">
            {loadingTasks ? '...' : todayHours.toFixed(1)}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Tareas hoy</p>
          <p className="text-3xl font-bold text-gray-900">
            {loadingTasks ? '...' : todayTasks?.length || 0}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Horas este mes</p>
          <p className="text-3xl font-bold text-gray-900">
            {loadingKpis ? '...' : kpis?.totalHours?.toFixed(1) || 0}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Cumplimiento</p>
          <p className="text-3xl font-bold text-green-600">
            {loadingKpis
              ? '...'
              : `${kpis?.planningCompliance?.tasksCompliancePercentage?.toFixed(0) || 0}%`}
          </p>
        </div>
      </div>

      {/* KPIs del mes */}
      {kpis && <KPISummaryCard kpis={kpis} />}

      {/* Tareas de hoy */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Tareas de hoy</h2>
        {loadingTasks ? (
          <p className="text-gray-500">Cargando...</p>
        ) : todayTasks?.length === 0 ? (
          <p className="text-gray-500">No hay tareas registradas para hoy</p>
        ) : (
          <div className="space-y-2">
            {todayTasks?.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: task.taskTypeColor || '#6B7280' }}
                  />
                  <div>
                    <p className="font-medium">{task.projectName}</p>
                    <p className="text-sm text-gray-500">
                      {task.clientName} - {task.taskTypeName}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{task.hours}h</p>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      task.status === 'COMPLETED'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {task.status === 'COMPLETED' ? 'Realizada' : 'Planificada'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
