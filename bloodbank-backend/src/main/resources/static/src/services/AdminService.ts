import { Admin } from '../models/Admin'
import { getItem, addItem, updateItem, removeItem } from './storage'

const KEY = 'admins'

export function listAdmins(): Admin[] {
  return getItem<Admin>(KEY)
}

export function createAdmin(a: Admin) {
  const admins = getItem<Admin>(KEY)
  if (admins.length > 0) {
    return
  }
  addItem<Admin>(KEY, a)
}

export function updateAdmin(id: string, patch: Partial<Admin>) {
  updateItem<Admin>(KEY, i => i.adminId === id, i => ({ ...i, ...patch }))
}

export function deleteAdmin(id: string) {
  removeItem<Admin>(KEY, i => i.adminId === id)
}
