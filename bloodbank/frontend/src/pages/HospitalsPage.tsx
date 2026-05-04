import React, { useState, useEffect } from 'react'
import { Hospital } from '../models/Hospital'
import { listHospitals, createHospital, updateHospital, deleteHospital } from '../services/HospitalService'
import { logAction } from '../services/NotificationService'

const HospitalsPage: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Hospital>>({})

  useEffect(() => {
    loadHospitals()
  }, [])

  const loadHospitals = async () => {
    setHospitals(await listHospitals())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      await updateHospital(editingId, form)
      await logAction('UPDATE_HOSPITAL', undefined, `Updated hospital ${editingId}`)
    } else {
      const newId = `H${Date.now()}`
      await createHospital({ ...form, hospitalId: newId } as Hospital)
      await logAction('CREATE_HOSPITAL', undefined, `Created new hospital ${newId}`)
    }
    setForm({})
    setShowForm(false)
    setEditingId(null)
    await loadHospitals()
  }

  const handleEdit = (hospital: Hospital) => {
    setForm(hospital)
    setEditingId(hospital.hospitalId)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await deleteHospital(id)
      await logAction('DELETE_HOSPITAL', undefined, `Deleted hospital ${id}`)
      await loadHospitals()
    }
  }

  const handleCancel = () => {
    setForm({})
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="page-container">
      <h2 className="page-title">🏥 Hospitals</h2>
      <button className="btn btn-primary" onClick={() => setShowForm(true)}>
        + Add Hospital
      </button>

      {showForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">{editingId ? 'Edit' : 'Add'} Hospital</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Hospital Name *</label>
                <input
                  type="text"
                  required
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
              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={form.address || ''}
                  onChange={e => setForm({ ...form, address: e.target.value })}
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
        {hospitals.length === 0 ? (
          <div className="empty-state">
            <p>No hospitals yet. Add one to get started!</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map(hospital => (
                <tr key={hospital.hospitalId}>
                  <td>{hospital.name}</td>
                  <td>{hospital.contactNumber}</td>
                  <td>{hospital.email}</td>
                  <td>{hospital.address}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary" onClick={() => handleEdit(hospital)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(hospital.hospitalId)}>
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

export default HospitalsPage
