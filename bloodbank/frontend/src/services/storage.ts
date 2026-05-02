import { Admin } from '../models/Admin'
import { Donor } from '../models/Donor'
import { Hospital } from '../models/Hospital'
import { BloodUnit } from '../models/BloodUnit'
import { Request } from '../models/Request'
import { ActivityLog } from '../models/ActivityLog'

function loadSeed<T>(key: string, seedPath: string): T[] {
  const existing = localStorage.getItem(key)
  if (existing) return JSON.parse(existing) as T[]
  try {
    // fetch seed from public folder
    // note: in dev server this will work; in build ensure files are copied to /dist
    // we do a synchronous fallback to empty array if network fails
    fetch(seedPath)
      .then(r => r.json())
      .then(data => localStorage.setItem(key, JSON.stringify(data)))
  } catch (e) {
    console.warn('Could not load seed', seedPath, e)
  }
  return []
}

export function initStorage() {
  loadSeed<Donor>('donors', '/data/donors.json')
  loadSeed<Hospital>('hospitals', '/data/hospitals.json')
  loadSeed<Admin>('admins', '/data/admins.json')
  loadSeed<BloodUnit>('inventory', '/data/inventory.json')
  loadSeed<Request>('requests', '/data/requests.json')
  loadSeed<ActivityLog>('activityLog', '/data/activity_log.json')
}

export function getItem<T>(key: string): T[] {
  const raw = localStorage.getItem(key)
  return raw ? (JSON.parse(raw) as T[]) : []
}

export function setItem<T>(key: string, items: T[]) {
  localStorage.setItem(key, JSON.stringify(items))
}

export function addItem<T extends { [key: string]: any }>(key: string, item: T) {
  const items = getItem<T>(key)
  items.push(item)
  setItem(key, items)
}

export function updateItem<T extends { [key: string]: any }>(key: string, predicate: (i: T) => boolean, updater: (i: T) => T) {
  const items = getItem<T>(key)
  const updated = items.map(i => (predicate(i) ? updater(i) : i))
  setItem(key, updated)
}

export function removeItem<T>(key: string, predicate: (i: T) => boolean) {
  const items = getItem<T>(key)
  setItem(key, items.filter(i => !(predicate(i))))
}
