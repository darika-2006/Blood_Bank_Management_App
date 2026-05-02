import { BloodUnit } from '../models/BloodUnit'
import { getItem, addItem, updateItem, removeItem } from './storage'

const KEY = 'inventory'

export function listInventory(): BloodUnit[] {
  return getItem<BloodUnit>(KEY)
}

export function createBloodUnit(b: BloodUnit) {
  addItem<BloodUnit>(KEY, b)
}

export function updateBloodUnit(id: string, patch: Partial<BloodUnit>) {
  updateItem<BloodUnit>(KEY, i => i.unitId === id, i => ({ ...i, ...patch }))
}

export function deleteBloodUnit(id: string) {
  removeItem<BloodUnit>(KEY, i => i.unitId === id)
}

export function getByBloodGroup(group: string): BloodUnit[] {
  return listInventory().filter(u => u.bloodGroup === group && u.status === 'available')
}
