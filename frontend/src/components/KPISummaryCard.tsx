import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import type { KPIResponse } from '../types'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

interface Props {
  kpis: KPIResponse
}

export default function KPISummaryCard({ kpis }: Props) {
  const taskTypeData = kpis.hoursByTaskType.map((item, index) => ({
    ...item,
    color: COLORS[index % COLORS.length],
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Distribución por tipo de tarea */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Horas por tipo de tarea</h3>
        <div className="flex items-center">
          <div className="w-1/2">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={taskTypeData}
                  dataKey="hours"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                >
                  {taskTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-1/2 space-y-2">
            {taskTypeData.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  <div
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </div>
                <span className="font-medium">{item.hours}h ({item.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Horas por cliente */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Horas por cliente</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={kpis.hoursByClient} layout="vertical">
            <XAxis type="number" />
            <YAxis type="category" dataKey="name" width={100} />
            <Tooltip />
            <Bar dataKey="hours" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Reuniones vs Desarrollo */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Reuniones vs Desarrollo</h3>
        <div className="flex items-center justify-around">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">
              {kpis.meetingsPercentage?.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500">Reuniones</p>
          </div>
          <div className="h-16 w-px bg-gray-200" />
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">
              {kpis.developmentPercentage?.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500">Desarrollo</p>
          </div>
        </div>
      </div>

      {/* Cumplimiento de planificación */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Cumplimiento de planificación</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Horas ejecutadas vs planificadas</span>
              <span className="font-medium">
                {kpis.planningCompliance?.hoursCompliancePercentage?.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(kpis.planningCompliance?.hoursCompliancePercentage || 0, 100)}%`,
                }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Tareas completadas</span>
              <span className="font-medium">
                {kpis.planningCompliance?.executedTasksCount} / {kpis.planningCompliance?.plannedTasksCount}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(kpis.planningCompliance?.tasksCompliancePercentage || 0, 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
