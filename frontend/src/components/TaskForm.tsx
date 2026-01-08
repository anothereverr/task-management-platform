import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { clientService } from '../services/clientService'
import { projectService } from '../services/projectService'
import { taskTypeService } from '../services/taskTypeService'
import type { Task, TaskFormData } from '../types'

interface Props {
  task?: Task | null
  defaultDate: string
  onSubmit: (data: TaskFormData) => void
  onCancel: () => void
  onDelete?: () => void
  isLoading: boolean
}

export default function TaskForm({
  task,
  defaultDate,
  onSubmit,
  onCancel,
  onDelete,
  isLoading,
}: Props) {
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: task
      ? {
          userId: task.userId,
          clientId: task.clientId,
          projectId: task.projectId,
          taskTypeId: task.taskTypeId,
          date: task.date,
          hours: task.hours,
          description: task.description || '',
          status: task.status,
        }
      : {
          userId: user?.id,
          date: defaultDate,
          hours: 1,
          status: 'PLANNED',
        },
  })

  const selectedClientId = watch('clientId')

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: clientService.getAll,
  })

  const { data: projects } = useQuery({
    queryKey: ['projects', selectedClientId],
    queryFn: () => projectService.getByClientId(Number(selectedClientId)),
    enabled: !!selectedClientId,
  })

  const { data: taskTypes } = useQuery({
    queryKey: ['taskTypes'],
    queryFn: taskTypeService.getAll,
  })

  // Reset project when client changes
  useEffect(() => {
    if (!task && selectedClientId) {
      setValue('projectId', 0)
    }
  }, [selectedClientId, setValue, task])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">
          {task ? 'Editar Tarea' : 'Nueva Tarea'}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register('userId')} />

          <div>
            <label className="label">Fecha</label>
            <input
              type="date"
              className="input"
              {...register('date', { required: 'La fecha es requerida' })}
            />
            {errors.date && (
              <p className="text-sm text-red-600 mt-1">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="label">Cliente</label>
            <select
              className="input"
              {...register('clientId', { required: 'El cliente es requerido' })}
            >
              <option value="">Seleccionar cliente</option>
              {clients?.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
            {errors.clientId && (
              <p className="text-sm text-red-600 mt-1">{errors.clientId.message}</p>
            )}
          </div>

          <div>
            <label className="label">Proyecto</label>
            <select
              className="input"
              {...register('projectId', { required: 'El proyecto es requerido' })}
              disabled={!selectedClientId}
            >
              <option value="">Seleccionar proyecto</option>
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            {errors.projectId && (
              <p className="text-sm text-red-600 mt-1">{errors.projectId.message}</p>
            )}
          </div>

          <div>
            <label className="label">Tipo de tarea</label>
            <select
              className="input"
              {...register('taskTypeId', { required: 'El tipo es requerido' })}
            >
              <option value="">Seleccionar tipo</option>
              {taskTypes?.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            {errors.taskTypeId && (
              <p className="text-sm text-red-600 mt-1">{errors.taskTypeId.message}</p>
            )}
          </div>

          <div>
            <label className="label">Horas</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              className="input"
              {...register('hours', {
                required: 'Las horas son requeridas',
                min: { value: 0.25, message: 'Mínimo 0.25 horas' },
                max: { value: 24, message: 'Máximo 24 horas' },
              })}
            />
            {errors.hours && (
              <p className="text-sm text-red-600 mt-1">{errors.hours.message}</p>
            )}
          </div>

          <div>
            <label className="label">Estado</label>
            <select className="input" {...register('status')}>
              <option value="PLANNED">Planificada</option>
              <option value="COMPLETED">Realizada</option>
            </select>
          </div>

          <div>
            <label className="label">Descripción (opcional)</label>
            <textarea
              className="input"
              rows={3}
              {...register('description')}
              placeholder="Detalles de la tarea..."
            />
          </div>

          <div className="flex justify-between pt-4">
            <div>
              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="btn btn-danger"
                >
                  Eliminar
                </button>
              )}
            </div>
            <div className="flex space-x-2">
              <button type="button" onClick={onCancel} className="btn btn-secondary">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary disabled:opacity-50"
              >
                {isLoading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
