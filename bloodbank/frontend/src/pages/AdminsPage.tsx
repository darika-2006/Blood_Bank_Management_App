import React, { useState, useEffect } from 'react'
import { Admin } from '../models/Admin'
import { listAdmins, createAdmin, updateAdmin } from '../services/AdminService'
import { logAction } from '../services/NotificationService'

const AdminsPage: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Admin>>({})

  useEffect(() => {
    loadAdmins()
  }, [])

  const loadAdmins = async () => {
    setAdmins(await listAdmins())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      await updateAdmin(editingId, form)
      await logAction('UPDATE_ADMIN', undefined, `Updated admin ${editingId}`)
    } else {
      const newId = `A${Date.now()}`
      await createAdmin({ ...form, adminId: newId } as Admin)
      await logAction('CREATE_ADMIN', undefined, `Created new admin ${newId}`)
    }
    setForm({})
    setShowForm(false)
    setEditingId(null)
    await loadAdmins()
  }

  const handleEdit = (admin: Admin) => {
    setForm(admin)
    setEditingId(admin.adminId)
    setShowForm(true)
  }

  const handleCancel = () => {
    setForm({})
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="page-container">
      <h2 className="page-title">🔐 System Admins</h2>
      {admins.length === 0 ? (
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add Admin
        </button>
      ) : (
        <div className="alert alert-info">
          Only one system admin is allowed. You can edit the existing admin details below.
        </div>
      )}

      {showForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">{editingId ? 'Edit' : 'Add'} Admin</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  required
                  value={form.username || ''}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={form.name || ''}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Contact Number</label>
                <input
                  type="tel"
                  value={form.contactNumber || ''}
                  onChange={e => setForm({ ...form, contactNumber: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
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
        {admins.length === 0 ? (
          <div className="empty-state">
            <p>No admins yet. Add one to get started!</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map(admin => (
                <tr key={admin.adminId}>
                  <td><strong>{admin.username}</strong></td>
                  <td>{admin.name}</td>
                  <td>{admin.contactNumber}</td>
                  <td>{admin.email}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary" onClick={() => handleEdit(admin)}>
                        Edit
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

export default AdminsPage
