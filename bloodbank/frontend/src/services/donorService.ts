import { Donor } from '../models/Donor'
import { apiRequest } from './api'

export function listDonors(): Promise<Donor[]> {
  return apiRequest<Donor[]>('/donors')
}

export function createDonor(d: Donor) {
  return apiRequest<Donor>('/donors', { method: 'POST', body: JSON.stringify(d) })
}

export function updateDonor(id: string, patch: Partial<Donor>) {
  return apiRequest<Donor>(`/donors/${id}`, { method: 'PUT', body: JSON.stringify(patch) })
}

export function deleteDonor(id: string) {
  return apiRequest<void>(`/donors/${id}`, { method: 'DELETE' })
}
