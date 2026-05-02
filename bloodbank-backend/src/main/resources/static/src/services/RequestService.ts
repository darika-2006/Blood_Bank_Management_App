import { Request } from '../models/Request'
import { getItem, addItem, updateItem, removeItem } from './storage'

const KEY = 'requests'

export function listRequests(): Request[] {
  return getItem<Request>(KEY)
}

export function createRequest(r: Request) {
  addItem<Request>(KEY, r)
}

export function updateRequest(id: string, patch: Partial<Request>) {
  updateItem<Request>(KEY, i => i.requestId === id, i => ({ ...i, ...patch }))
}

export function deleteRequest(id: string) {
  removeItem<Request>(KEY, i => i.requestId === id)
}

export function getByHospital(hospitalId: string): Request[] {
  return listRequests().filter(r => r.hospitalId === hospitalId)
}
