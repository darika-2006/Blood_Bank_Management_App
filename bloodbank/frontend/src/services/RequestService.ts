import { Request } from '../models/Request'
import { apiRequest } from './api'

export function listRequests(): Promise<Request[]> {
  return apiRequest<Request[]>('/requests')
}

export function createRequest(r: Request) {
  return apiRequest<Request>('/requests', { method: 'POST', body: JSON.stringify(r) })
}

export function updateRequest(id: string, patch: Partial<Request>) {
  return apiRequest<Request>(`/requests/${id}`, { method: 'PUT', body: JSON.stringify(patch) })
}

export function deleteRequest(id: string) {
  return apiRequest<void>(`/requests/${id}`, { method: 'DELETE' })
}

export async function getByHospital(hospitalId: string): Promise<Request[]> {
  return (await listRequests()).filter(r => r.hospitalId === hospitalId)
}
