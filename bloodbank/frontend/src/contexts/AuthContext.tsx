import React, { createContext, useContext, useState, useEffect } from 'react'
import { LoginCredentials } from '../models/User'
import AuthService, { User as ServiceUser } from '../services/AuthService'
import { ROLE_PERMISSIONS } from '../services/PermissionService'

interface AuthContextType {
  user: ServiceUser | null
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<boolean>
  logout: () => void
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<ServiceUser | null>(null)

useEffect(() => {
  try {
    const currentUser = AuthService.getCurrentUser()
    setUser(currentUser)
  } catch {
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')
    setUser(null)
  }
}, [])
  const handleLogin = async (credentials: LoginCredentials): Promise<boolean> => {
  try {
    const response = await AuthService.login(credentials)

    AuthService.saveAuth(response.token, response.user)
    setUser(response.user)

    return true
  } catch (error) {
    console.error('Login failed:', error)
    return false
  }
}

  const handleLogout = () => {
    AuthService.logout()
    setUser(null)
  }

  const hasPermission = (permission: string): boolean => {
    if (!user) return false
    const permissions = ROLE_PERMISSIONS[user.role] || []
    return permissions.includes(permission)
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login: handleLogin,
    logout: handleLogout,
    hasPermission,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
