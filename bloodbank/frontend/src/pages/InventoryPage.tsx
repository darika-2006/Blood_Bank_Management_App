import React, { useState, useEffect } from 'react'
import { BloodUnit } from '../models/BloodUnit'
import { listInventory, createBloodUnit, updateBloodUnit, deleteBloodUnit } from '../services/InventoryService'
import { logAction } from '../services/NotificationService'

const InventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<BloodUnit[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<BloodUnit>>({})

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = async () => {
    setInventory(await listInventory())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      await updateBloodUnit(editingId, form)
      await logAction('UPDATE_INVENTORY', undefined, `Updated blood unit ${editingId}`)
    } else {
      const newId = `U${Date.now()}`
      await createBloodUnit({ ...form, unitId: newId, status: 'available' } as BloodUnit)
      await logAction('CREATE_INVENTORY', undefined, `Added new blood unit ${newId}`)
    }
    setForm({})
    setShowForm(false)
    setEditingId(null)
    await loadInventory()
  }

  const handleEdit = (unit: BloodUnit) => {
    setForm(unit)
    setEditingId(unit.unitId)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await deleteBloodUnit(id)
      await logAction('DELETE_INVENTORY', undefined, `Deleted blood unit ${id}`)
      await loadInventory()
    }
  }

  const handleCancel = () => {
    setForm({})
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="page-container">
      <h2 className="page-title">🩸 Blood Inventory</h2>
      <button className="btn btn-primary" onClick={() => setShowForm(true)}>
        + Add Blood Unit
      </button>

      {showForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">{editingId ? 'Edit' : 'Add'} Blood Unit</div>
            <form onSubmit={handleSubmit}>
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
                <label>Expiry Date</label>
                <input
                  type="date"
                  value={form.expiryDate || ''}
                  onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={form.status || 'available'}
                  onChange={e => setForm({ ...form, status: e.target.value as any })}
                >
                  <option value="available">Available</option>
                  <option value="used">Used</option>
                  <option value="expired">Expired</option>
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
        {inventory.length === 0 ? (
          <div className="empty-state">
            <p>No blood units in inventory. Add one to get started!</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Quantity</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(unit => (
                <tr key={unit.unitId}>
                  <td><strong>{unit.bloodGroup}</strong></td>
                  <td>{unit.quantity} units</td>
                  <td>{unit.expiryDate ? new Date(unit.expiryDate).toLocaleDateString() : 'N/A'}</td>
                  <td>
                    <span className={`status-badge status-${unit.status}`}>
                      {unit.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary" onClick={() => handleEdit(unit)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(unit.unitId)}>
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

export default InventoryPage
