import { ActivityLog } from '../models/ActivityLog'
import { apiRequest } from './api'

export function listActivityLog(): Promise<ActivityLog[]> {
  return apiRequest<ActivityLog[]>('/activity-log')
}

export function logAction(action: string, userId?: string, details?: string) {
  const log: ActivityLog = {
    logId: `L${Date.now()}`,
    userId,
    action,
    timestamp: new Date().toISOString(),
    details
  }
  return apiRequest<ActivityLog>('/activity-log', { method: 'POST', body: JSON.stringify(log) })
}
