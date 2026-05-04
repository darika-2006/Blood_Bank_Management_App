import { Hospital } from '../models/Hospital'
import { apiRequest } from './api'

export function listHospitals(): Promise<Hospital[]> {
  return apiRequest<Hospital[]>('/hospitals')
}

export function createHospital(h: Hospital) {
  return apiRequest<Hospital>('/hospitals', { method: 'POST', body: JSON.stringify(h) })
}

export function updateHospital(id: string, patch: Partial<Hospital>) {
  return apiRequest<Hospital>(`/hospitals/${id}`, { method: 'PUT', body: JSON.stringify(patch) })
}

export function deleteHospital(id: string) {
  return apiRequest<void>(`/hospitals/${id}`, { method: 'DELETE' })
}
