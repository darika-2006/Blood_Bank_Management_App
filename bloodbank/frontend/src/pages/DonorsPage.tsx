import React, { useState, useEffect } from 'react'
import { Donor } from '../models/Donor'
import { listDonors, createDonor, updateDonor, deleteDonor } from '../services/donorService'
import { logAction } from '../services/NotificationService'

const DonorsPage: React.FC = () => {
  const [donors, setDonors] = useState<Donor[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Donor>>({})

  useEffect(() => {
    loadDonors()
  }, [])

  const loadDonors = async () => {
    setDonors(await listDonors())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      await updateDonor(editingId, form)
      await logAction('UPDATE_DONOR', undefined, `Updated donor ${editingId}`)
    } else {
      const newId = `D${Date.now()}`
      await createDonor({ ...form, donorId: newId } as Donor)
      await logAction('CREATE_DONOR', undefined, `Created new donor ${newId}`)
    }
    setForm({})
    setShowForm(false)
    setEditingId(null)
    await loadDonors()
  }

  const handleEdit = (donor: Donor) => {
    setForm(donor)
    setEditingId(donor.donorId)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await deleteDonor(id)
      await logAction('DELETE_DONOR', undefined, `Deleted donor ${id}`)
      await loadDonors()
    }
  }

  const handleCancel = () => {
    setForm({})
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="page-container">
      <h2 className="page-title">👥 Donors</h2>
      <button className="btn btn-primary" onClick={() => setShowForm(true)}>
        + Add Donor
      </button>

      {showForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">{editingId ? 'Edit' : 'Add'} Donor</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Age *</label>
                  <input
                    type="number"
                    required
                    value={form.age || ''}
                    onChange={e => setForm({ ...form, age: parseInt(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select
                    required
                    value={form.gender || ''}
                    onChange={e => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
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
        {donors.length === 0 ? (
          <div className="empty-state">
            <p>No donors yet. Add one to get started!</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Blood Group</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Last Donation</th>
                <th>Total Donations</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {donors.map(donor => (
                <tr key={donor.donorId}>
                  <td>{donor.name}</td>
                  <td>{donor.age}</td>
                  <td>{donor.gender}</td>
                  <td><strong>{donor.bloodGroup}</strong></td>
                  <td>{donor.contactNumber}</td>
                  <td>{donor.email}</td>
                  <td>{donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'Never'}</td>
                  <td>{donor.totalDonations || 0}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary" onClick={() => handleEdit(donor)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(donor.donorId)}>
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

export default DonorsPage
