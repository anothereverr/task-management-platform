import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import type { AuthRequest, Role } from '../types'

interface AuthUser {
  id: number
  email: string
  fullName: string
  role: Role
}

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: AuthRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const storedUser = authService.getStoredUser()
    const storedToken = authService.getStoredToken()

    if (storedUser && storedToken) {
      setUser(storedUser)
    }
    setIsLoading(false)
  }, [])

  const login = async (credentials: AuthRequest) => {
    const response = await authService.login(credentials)
    authService.storeAuth(response)
    setUser({
      id: response.userId,
      email: response.email,
      fullName: response.fullName,
      role: response.role,
    })
    navigate('/')
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
