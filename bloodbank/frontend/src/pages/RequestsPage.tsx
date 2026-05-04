import React, { useState, useEffect } from 'react'
import { Request } from '../models/Request'
import { listRequests, createRequest, updateRequest, deleteRequest } from '../services/RequestService'
import { logAction } from '../services/NotificationService'

const RequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Request>>({})

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    setRequests(await listRequests())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      await updateRequest(editingId, { ...form, priority: form.priority || 'normal' })
      await logAction('UPDATE_REQUEST', undefined, `Updated request ${editingId}`)
    } else {
      const newId = `R${Date.now()}`
      await createRequest({
        ...form,
        requestId: newId,
        requestDate: new Date().toISOString().split('T')[0],
        priority: form.priority || 'normal'
      } as Request)
      await logAction('CREATE_REQUEST', undefined, `Created new request ${newId}`)
    }
    setForm({})
    setShowForm(false)
    setEditingId(null)
    await loadRequests()
  }

  const handleEdit = (request: Request) => {
    setForm(request)
    setEditingId(request.requestId)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await deleteRequest(id)
      await logAction('DELETE_REQUEST', undefined, `Deleted request ${id}`)
      await loadRequests()
    }
  }

  const handleCancel = () => {
    setForm({})
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="page-container">
      <h2 className="page-title">📋 Blood Requests</h2>
      <button className="btn btn-primary" onClick={() => setShowForm(true)}>
        + Create Request
      </button>

      {showForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">{editingId ? 'Edit' : 'Create'} Request</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Hospital ID *</label>
                <input
                  type="text"
                  required
                  value={form.hospitalId || ''}
                  onChange={e => setForm({ ...form, hospitalId: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Blood Group *</label>
                <select
                  required
                  value={form.bloodGroup || ''}
                  onChange={e => setForm({ ...form, bloodGroup: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  required
                  value={form.quantity || ''}
                  onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={form.priority || 'normal'}
                  onChange={e => setForm({ ...form, priority: e.target.value as Request['priority'] })}
                >
                  <option value="normal">Normal</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={form.status || 'pending'}
                  onChange={e => setForm({ ...form, status: e.target.value as any })}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="denied">Denied</option>
                  <option value="fulfilled">Fulfilled</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        {requests.length === 0 ? (
          <div className="empty-state">
            <p>No requests yet. Create one to get started!</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Hospital</th>
                <th>Blood Group</th>
                <th>Quantity</th>
                <th>Request Date</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Fulfilled Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.requestId}>
                  <td><strong>{req.requestId}</strong></td>
                  <td>{req.hospitalId}</td>
                  <td>{req.bloodGroup}</td>
                  <td>{req.quantity} units</td>
                  <td>{new Date(req.requestDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge status-${req.status}`}>
                      {req.status}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${req.priority || 'normal'}`}>
                      {req.priority || 'normal'}
                    </span>
                  </td>
                  <td>{req.fulfilledDate ? new Date(req.fulfilledDate).toLocaleDateString() : 'Pending'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary" onClick={() => handleEdit(req)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(req.requestId)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default RequestsPage
