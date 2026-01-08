import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { clientService } from '../services/clientService'
import type { Client, ClientFormData } from '../types'

export default function ClientsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)

  const { data: clients, isLoading } = useQuery({
    queryKey: ['allClients'],
    queryFn: clientService.getAll,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientFormData>()

  const createMutation = useMutation({
    mutationFn: clientService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allClients'] })
      closeForm()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ClientFormData }) =>
      clientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allClients'] })
      closeForm()
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: clientService.deactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allClients'] })
    },
  })

  const openForm = (client?: Client) => {
    if (client) {
      setEditingClient(client)
      reset({ name: client.name, code: client.code, active: client.active })
    } else {
      setEditingClient(null)
      reset({ active: true })
    }
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingClient(null)
    reset()
  }

  const onSubmit = (data: ClientFormData) => {
    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <button onClick={() => openForm()} className="btn btn-primary">
          Nuevo cliente
        </button>
      </div>

      {isLoading ? (
        <p>Cargando...</p>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead className="bg-gray-50">
              <tr>
                <th className="th">Nombre</th>
                <th className="th">Código</th>
                <th className="th">Estado</th>
                <th className="th">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clients?.map((client) => (
                <tr key={client.id}>
                  <td className="td font-medium">{client.name}</td>
                  <td className="td">
                    <code className="bg-gray-100 px-2 py-1 rounded">
                      {client.code}
                    </code>
                  </td>
                  <td className="td">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        client.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {client.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="td">
                    <button
                      onClick={() => openForm(client)}
                      className="text-primary-600 hover:text-primary-700 mr-3"
                    >
                      Editar
                    </button>
                    {client.active && (
                      <button
                        onClick={() => deactivateMutation.mutate(client.id)}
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
              {editingClient ? 'Editar Cliente' : 'Nuevo Cliente'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                  placeholder="Ej: CLI-001"
                  {...register('code', {
                    required: 'Requerido',
                    pattern: {
                      value: /^[A-Z0-9-]+$/,
                      message: 'Solo mayúsculas, números y guiones',
                    },
                  })}
                />
                {errors.code && (
                  <p className="text-sm text-red-600">{errors.code.message}</p>
                )}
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
