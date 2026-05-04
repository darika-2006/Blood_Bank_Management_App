import { BloodUnit } from '../models/BloodUnit'
import { apiRequest } from './api'

export function listInventory(): Promise<BloodUnit[]> {
  return apiRequest<BloodUnit[]>('/inventory')
}

export function createBloodUnit(b: BloodUnit) {
  return apiRequest<BloodUnit>('/inventory', { method: 'POST', body: JSON.stringify(b) })
}

export function updateBloodUnit(id: string, patch: Partial<BloodUnit>) {
  return apiRequest<BloodUnit>(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(patch) })
}

export function deleteBloodUnit(id: string) {
  return apiRequest<void>(`/inventory/${id}`, { method: 'DELETE' })
}

export async function getByBloodGroup(group: string): Promise<BloodUnit[]> {
  return (await listInventory()).filter(u => u.bloodGroup === group && u.status === 'available')
}
