import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navigation = [
  { name: 'Dashboard', href: '/', roles: ['ADMIN', 'USER'] },
  { name: 'Tareas', href: '/tasks', roles: ['ADMIN', 'USER'] },
  { name: 'Reportes', href: '/reports', roles: ['ADMIN', 'USER'] },
  { name: 'Usuarios', href: '/users', roles: ['ADMIN'] },
  { name: 'Clientes', href: '/clients', roles: ['ADMIN'] },
  { name: 'Proyectos', href: '/projects', roles: ['ADMIN'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const filteredNav = navigation.filter((item) =>
    item.roles.includes(user?.role || '')
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-bold text-primary-600">
                  Task Manager
                </span>
              </div>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
                {filteredNav.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      location.pathname === item.href
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.fullName}
                <span className="ml-2 px-2 py-1 text-xs bg-gray-100 rounded">
                  {user?.role}
                </span>
              </span>
              <button
                onClick={logout}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile navigation */}
      <div className="sm:hidden bg-white border-b">
        <div className="flex overflow-x-auto px-4 py-2 space-x-2">
          {filteredNav.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap ${
                location.pathname === item.href
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-600'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
