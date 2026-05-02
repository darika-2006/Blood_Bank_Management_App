export type UserRole =
  | 'admin'
  | 'hospital'
  | 'donor'
  | 'ADMIN'
  | 'HOSPITAL_ADMIN'
  | 'HOSPITAL_STAFF'
  | 'BLOOD_BANK_STAFF'
  | 'DONOR'

export interface User {
  userId: string
  username: string
  password?: string
  role: UserRole
  name: string
  email: string
  phone?: string
  isActive: boolean
  createdAt: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthContext {
  user: User | null
  isAuthenticated: boolean
  role: UserRole | null
  login: (credentials: LoginCredentials) => boolean
  logout: () => void
  hasPermission: (permission: string) => boolean
}
