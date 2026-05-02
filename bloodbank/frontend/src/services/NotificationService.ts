import { ActivityLog } from '../models/ActivityLog'
import { getItem, addItem } from './storage'

const KEY = 'activityLog'

export function listActivityLog(): ActivityLog[] {
  return getItem<ActivityLog>(KEY)
}

export function logAction(action: string, userId?: string, details?: string) {
  const log: ActivityLog = {
    logId: `L${Date.now()}`,
    userId,
    action,
    timestamp: new Date().toISOString(),
    details
  }
  addItem<ActivityLog>(KEY, log)
}
