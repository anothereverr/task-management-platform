import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, eachDayOfInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'
import { taskService } from '../services/taskService'
import TaskForm from '../components/TaskForm'
import type { Task, TaskFormData } from '../types'

export default function TasksPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string>('')

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['weekTasks', user?.id, format(weekStart, 'yyyy-MM-dd')],
    queryFn: () =>
      taskService.getByUserAndDateRange(
        user!.id,
        format(weekStart, 'yyyy-MM-dd'),
        format(weekEnd, 'yyyy-MM-dd')
      ),
    enabled: !!user,
  })

  const createMutation = useMutation({
    mutationFn: (data: TaskFormData) => taskService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekTasks'] })
      setShowForm(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: TaskFormData }) =>
      taskService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekTasks'] })
      setShowForm(false)
      setSelectedTask(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => taskService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weekTasks'] })
    },
  })

  const getTasksForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return tasks?.filter((task) => task.date === dateStr) || []
  }

  const getDayTotal = (date: Date) => {
    return getTasksForDay(date).reduce((sum, task) => sum + task.hours, 0)
  }

  const handleAddTask = (date: string) => {
    setSelectedDate(date)
    setSelectedTask(null)
    setShowForm(true)
  }

  const handleEditTask = (task: Task) => {
    setSelectedTask(task)
    setSelectedDate(task.date)
    setShowForm(true)
  }

  const handleSubmit = (data: TaskFormData) => {
    if (selectedTask) {
      updateMutation.mutate({ id: selectedTask.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Mis Tareas</h1>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
            className="btn btn-secondary"
          >
            Anterior
          </button>
          <span className="text-lg font-medium">
            {format(weekStart, "d MMM", { locale: es })} -{' '}
            {format(weekEnd, "d MMM yyyy", { locale: es })}
          </span>
          <button
            onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
            className="btn btn-secondary"
          >
            Siguiente
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">Cargando tareas...</div>
      ) : (
        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const dayTasks = getTasksForDay(day)
            const dayTotal = getDayTotal(day)
            const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

            return (
              <div
                key={day.toISOString()}
                className={`card ${isToday ? 'ring-2 ring-primary-500' : ''}`}
              >
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      {format(day, 'EEEE', { locale: es })}
                    </p>
                    <p className="font-bold">{format(day, 'd')}</p>
                  </div>
                  <p className="text-sm font-medium text-primary-600">
                    {dayTotal}h
                  </p>
                </div>

                <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                  {dayTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleEditTask(task)}
                      className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: task.taskTypeColor || '#6B7280' }}
                        />
                        <span className="font-medium">{task.hours}h</span>
                      </div>
                      <p className="truncate text-xs text-gray-600 mt-1">
                        {task.projectName}
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleAddTask(format(day, 'yyyy-MM-dd'))}
                  className="w-full text-center text-sm text-primary-600 hover:text-primary-700"
                >
                  + Agregar
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal del formulario */}
      {showForm && (
        <TaskForm
          task={selectedTask}
          defaultDate={selectedDate}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false)
            setSelectedTask(null)
          }}
          onDelete={
            selectedTask
              ? () => {
                  deleteMutation.mutate(selectedTask.id)
                  setShowForm(false)
                  setSelectedTask(null)
                }
              : undefined
          }
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  )
}
