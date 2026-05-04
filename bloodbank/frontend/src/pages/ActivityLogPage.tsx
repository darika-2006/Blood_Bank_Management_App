import React, { useState, useEffect } from 'react'
import { ActivityLog } from '../models/ActivityLog'
import { listActivityLog } from '../services/NotificationService'

const ActivityLogPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([])

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    const allLogs = await listActivityLog()
    setLogs(allLogs.reverse()) // Show newest first
  }

  return (
    <div className="page-container">
      <h2 className="page-title">📊 Activity Log</h2>

      <div style={{ marginTop: '2rem' }}>
        {logs.length === 0 ? (
          <div className="empty-state">
            <p>No activity logged yet.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>User</th>
                <th>Action</th>
                <th>Timestamp</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.logId}>
                  <td><code>{log.logId}</code></td>
                  <td>{log.userId || 'System'}</td>
                  <td><strong>{log.action}</strong></td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                  <td>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default ActivityLogPage
