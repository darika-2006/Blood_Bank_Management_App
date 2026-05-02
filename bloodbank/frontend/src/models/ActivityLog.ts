export interface ActivityLog {
  logId: string
  userId?: string
  action: string
  timestamp: string
  details?: string
}
