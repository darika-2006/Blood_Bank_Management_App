import { Hospital } from '../models/Hospital'
import { getItem, addItem, updateItem, removeItem } from './storage'

const KEY = 'hospitals'

export function listHospitals(): Hospital[] {
  return getItem<Hospital>(KEY)
}

export function createHospital(h: Hospital) {
  addItem<Hospital>(KEY, h)
}

export function updateHospital(id: string, patch: Partial<Hospital>) {
  updateItem<Hospital>(KEY, i => i.hospitalId === id, i => ({ ...i, ...patch }))
}

export function deleteHospital(id: string) {
  removeItem<Hospital>(KEY, i => i.hospitalId === id)
}
