import { Donor } from '../models/Donor'
import { getItem, addItem, updateItem, removeItem } from './storage'

const KEY = 'donors'

export function listDonors(): Donor[] {
  return getItem<Donor>(KEY)
}

export function createDonor(d: Donor) {
  addItem<Donor>(KEY, d)
}

export function updateDonor(id: string, patch: Partial<Donor>) {
  updateItem<Donor>(KEY, i => i.donorId === id, i => ({ ...i, ...patch }))
}

export function deleteDonor(id: string) {
  removeItem<Donor>(KEY, i => i.donorId === id)
}
