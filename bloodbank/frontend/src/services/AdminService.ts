import { Admin } from '../models/Admin'
import { apiRequest } from './api'

export function listAdmins(): Promise<Admin[]> {
  return apiRequest<Admin[]>('/admins')
}

export function createAdmin(a: Admin) {
  return apiRequest<Admin>('/admins', { method: 'POST', body: JSON.stringify(a) })
}

export function updateAdmin(id: string, patch: Partial<Admin>) {
  return apiRequest<Admin>(`/admins/${id}`, { method: 'PUT', body: JSON.stringify(patch) })
}

export function deleteAdmin(id: string) {
  return apiRequest<void>(`/admins/${id}`, { method: 'DELETE' })
}
