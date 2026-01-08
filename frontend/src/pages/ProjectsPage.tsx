import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { projectService } from '../services/projectService'
import { clientService } from '../services/clientService'
import type { Project, ProjectFormData } from '../types'

export default function ProjectsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const { data: projects, isLoading } = useQuery({
    queryKey: ['allProjects'],
    queryFn: projectService.getAll,
  })

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: clientService.getAll,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormData>()

  const createMutation = useMutation({
    mutationFn: projectService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allProjects'] })
      closeForm()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProjectFormData }) =>
      projectService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allProjects'] })
      closeForm()
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: projectService.deactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allProjects'] })
    },
  })

  const openForm = (project?: Project) => {
    if (project) {
      setEditingProject(project)
      reset({
        clientId: project.clientId,
        name: project.name,
        code: project.code,
        startDate: project.startDate,
        endDate: project.endDate,
        active: project.active,
      })
    } else {
      setEditingProject(null)
      reset({ active: true })
    }
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingProject(null)
    reset()
  }

  const onSubmit = (data: ProjectFormData) => {
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
        <button onClick={() => openForm()} className="btn btn-primary">
          Nuevo proyecto
        </button>
      </div>

      {isLoading ? (
        <p>Cargando...</p>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead className="bg-gray-50">
              <tr>
                <th className="th">Proyecto</th>
                <th className="th">Cliente</th>
                <th className="th">Código</th>
                <th className="th">Estado</th>
                <th className="th">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {projects?.map((project) => (
                <tr key={project.id}>
                  <td className="td font-medium">{project.name}</td>
                  <td className="td">{project.clientName}</td>
                  <td className="td">
                    <code className="bg-gray-100 px-2 py-1 rounded">
                      {project.code}
                    </code>
                  </td>
                  <td className="td">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        project.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {project.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="td">
                    <button
                      onClick={() => openForm(project)}
                      className="text-primary-600 hover:text-primary-700 mr-3"
                    >
                      Editar
                    </button>
                    {project.active && (
                      <button
                        onClick={() => deactivateMutation.mutate(project.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Desactivar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Cliente</label>
                <select
                  className="input"
                  {...register('clientId', { required: 'Requerido' })}
                >
                  <option value="">Seleccionar cliente</option>
                  {clients?.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
                {errors.clientId && (
                  <p className="text-sm text-red-600">{errors.clientId.message}</p>
                )}
              </div>

              <div>
                <label className="label">Nombre</label>
                <input
                  className="input"
                  {...register('name', { required: 'Requerido' })}
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="label">Código</label>
                <input
                  className="input uppercase"
                  placeholder="Ej: PROY-001"
                  {...register('code', { required: 'Requerido' })}
                />
                {errors.code && (
                  <p className="text-sm text-red-600">{errors.code.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Fecha inicio</label>
                  <input type="date" className="input" {...register('startDate')} />
                </div>
                <div>
                  <label className="label">Fecha fin</label>
                  <input type="date" className="input" {...register('endDate')} />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={closeForm} className="btn btn-secondary">
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="btn btn-primary"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
