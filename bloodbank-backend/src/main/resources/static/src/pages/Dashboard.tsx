import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Donor } from '../models/Donor'
import { Request } from '../models/Request'
import { Donation } from '../models/Donation'
import { Hospital } from '../models/Hospital'
import { listDonors, updateDonor } from '../services/donorService'
import { listRequests, updateRequest, createRequest } from '../services/RequestService'
import { listHospitals } from '../services/HospitalService'
import { listDonations, createDonation } from '../services/DonationService'
import { logAction } from '../services/NotificationService'
import './Dashboard.css'

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const roleLabelMap: Record<string, string> = {
    ADMIN: 'Admin',
    HOSPITAL_ADMIN: 'Hospital Admin',
    HOSPITAL_STAFF: 'Hospital Staff',
    BLOOD_BANK_STAFF: 'Blood Bank Staff',
    DONOR: 'Donor',
  }
  const roleClassMap: Record<string, string> = {
    ADMIN: 'admin',
    HOSPITAL_ADMIN: 'hospital',
    HOSPITAL_STAFF: 'hospital',
    BLOOD_BANK_STAFF: 'admin',
    DONOR: 'donor',
  }
  const roleLabel = user?.role ? roleLabelMap[user.role] || user.role : 'Unknown'
  const roleClass = user?.role ? roleClassMap[user.role] || 'donor' : 'donor'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-welcome">
        <div className="welcome-header">
          <h1>🩸 Welcome, {user?.name}!</h1>
          <p className="role-info">
            Role: <span className={`role-badge ${roleClass}`}>{roleLabel}</span>
          </p>
        </div>

        <button className="btn btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {user?.role === 'ADMIN' && <AdminDashboard />}
      {user?.role === 'HOSPITAL_ADMIN' && <HospitalDashboard />}
      {user?.role === 'HOSPITAL_STAFF' && <HospitalDashboard />}
      {user?.role === 'BLOOD_BANK_STAFF' && <AdminDashboard />}
      {user?.role === 'DONOR' && <DonorDashboard />}
    </div>
  )
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate()
  return (
  <div className="dashboard-grid">
    <div className="dashboard-card" onClick={() => navigate('/admins')} style={{cursor:'pointer'}}>
      <h3>👥 User Management</h3>
      <p>Manage admins, hospitals, and donors</p>
      <ul>
        <li>✓ Create/Edit/Delete Users</li>
        <li>✓ View all accounts</li>
        <li>✓ Manage permissions</li>
      </ul>
    </div>

    <div className="dashboard-card" onClick={() => navigate('/inventory')} style={{cursor:'pointer'}}>
      <h3>🩸 Blood Inventory</h3>
      <p>Complete inventory control</p>
      <ul>
        <li>✓ Add/Update blood units</li>
        <li>✓ Track expiry dates</li>
        <li>✓ Monitor stock levels</li>
      </ul>
    </div>

    <div className="dashboard-card" onClick={() => navigate('/requests')} style={{cursor:'pointer'}}>
      <h3>📋 Blood Requests</h3>
      <p>Manage all blood requests</p>
      <ul>
        <li>✓ Review requests</li>
        <li>✓ Approve/Deny requests</li>
        <li>✓ Track fulfillment</li>
      </ul>
    </div>

    <div className="dashboard-card" onClick={() => navigate('/activity-log')} style={{cursor:'pointer'}}>
      <h3>📊 Activity Log</h3>
      <p>Complete system audit trail</p>
      <ul>
        <li>✓ View all actions</li>
        <li>✓ Track changes</li>
        <li>✓ Security monitoring</li>
      </ul>
    </div>
  </div>
  )
}
const HospitalDashboard: React.FC = () => {
  const navigate = useNavigate()
  return (
  <div className="dashboard-grid">
    <div className="dashboard-card" onClick={() => navigate('/inventory')} style={{cursor:'pointer'}}>
      <h3>🩸 View Blood Inventory</h3>
      <p>Check available blood units</p>
      <ul>
        <li>✓ View blood groups</li>
        <li>✓ Check quantities</li>
        <li>✓ See availability status</li>
      </ul>
    </div>

    <div className="dashboard-card" onClick={() => navigate('/requests')} style={{cursor:'pointer'}}>
      <h3>📋 Create Blood Request</h3>
      <p>Request blood units for patients</p>
      <ul>
        <li>✓ Select blood group</li>
        <li>✓ Specify quantity</li>
        <li>✓ Track request status</li>
      </ul>
    </div>

    <div className="dashboard-card" onClick={() => navigate('/requests')} style={{cursor:'pointer'}}>
      <h3>📊 Request Status</h3>
      <p>Monitor your blood requests</p>
      <ul>
        <li>✓ View pending requests</li>
        <li>✓ Check fulfillment date</li>
        <li>✓ Get notifications</li>
      </ul>
    </div>
  </div>
  )
}

const DonorDashboard: React.FC = () => {
  const { user } = useAuth()
  const [donor, setDonor] = useState<Donor | null>(null)
  const [requests, setRequests] = useState<Request[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [showEmergencyForm, setShowEmergencyForm] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [emergencyForm, setEmergencyForm] = useState({
    hospitalId: '',
    bloodGroup: '',
    quantity: 1,
  })

  const loadData = () => {
    const allRequests = listRequests()
    setRequests(allRequests)
    setHospitals(listHospitals())

    const donorRecord = listDonors().find(
      record => record.email?.toLowerCase() === user?.email?.toLowerCase()
    )
    setDonor(donorRecord || null)

    const donorDonations = listDonations().filter(
      donation => donation.donorEmail?.toLowerCase() === user?.email?.toLowerCase()
    )
    setDonations(donorDonations)
  }

  useEffect(() => {
    loadData()
  }, [user])

  useEffect(() => {
    if (donor && !emergencyForm.bloodGroup) {
      setEmergencyForm(prev => ({ ...prev, bloodGroup: donor.bloodGroup }))
    }
  }, [donor, emergencyForm.bloodGroup])

  const lastDonation = donor?.lastDonationDate ? new Date(`${donor.lastDonationDate}T00:00:00`) : null
  const daysSinceDonation = lastDonation
    ? Math.floor((Date.now() - lastDonation.getTime()) / (1000 * 60 * 60 * 24))
    : null
  const eligibleToDonate = !lastDonation || (daysSinceDonation ?? 0) >= 56
  const nextEligibleDate = lastDonation
    ? new Date(lastDonation.getTime() + 56 * 24 * 60 * 60 * 1000)
    : null
  const daysRemaining = lastDonation ? Math.max(0, 56 - (daysSinceDonation ?? 0)) : 0

  const formatDate = (value?: string | null) =>
    value ? new Date(`${value}T00:00:00`).toLocaleDateString() : 'Never'

  const sortedRequests = useMemo(() => {
    return [...requests].sort((a, b) => {
      const aPriority = a.priority === 'emergency' ? 0 : 1
      const bPriority = b.priority === 'emergency' ? 0 : 1
      if (aPriority !== bPriority) return aPriority - bPriority
      return new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()
    })
  }, [requests])

  const openRequests = useMemo(
    () => sortedRequests.filter(req => req.status === 'pending' || req.status === 'approved'),
    [sortedRequests]
  )

  const matchingRequests = useMemo(() => {
    if (!donor) return []
    return openRequests.filter(req => req.bloodGroup === donor.bloodGroup)
  }, [donor, openRequests])

  const emergencyRequests = useMemo(
    () => openRequests.filter(req => req.priority === 'emergency'),
    [openRequests]
  )

  const donationHistory = useMemo(
    () => [...donations].sort((a, b) => new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime()),
    [donations]
  )

  const handleDonate = (request: Request) => {
    setError('')
    setMessage('')

    if (!donor) {
      setError('Donor profile not found. Please contact admin to complete your profile.')
      return
    }

    if (!eligibleToDonate) {
      setError(`You can donate again in ${daysRemaining} days.`)
      return
    }

    const today = new Date().toISOString().split('T')[0]
    updateRequest(request.requestId, {
      status: 'fulfilled',
      fulfilledDate: today,
    })
    updateDonor(donor.donorId, {
      lastDonationDate: today,
      totalDonations: (donor.totalDonations ?? 0) + 1,
    })
    createDonation({
      donationId: `DN${Date.now()}`,
      donorId: donor.donorId,
      donorName: donor.name,
      donorEmail: donor.email,
      bloodGroup: donor.bloodGroup,
      hospitalId: request.hospitalId,
      requestId: request.requestId,
      quantity: request.quantity,
      donationDate: today,
    })
    logAction('DONATION', donor.donorId, `Donated ${request.quantity} unit(s) for request ${request.requestId}`)
    setMessage('Donation recorded successfully.')
    loadData()
  }

  const handleEmergencySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!donor) {
      setError('Donor profile not found. Please contact admin to complete your profile.')
      return
    }

    const today = new Date().toISOString().split('T')[0]
    const requestId = `ER${Date.now()}`
    createRequest({
      requestId,
      hospitalId: emergencyForm.hospitalId,
      bloodGroup: emergencyForm.bloodGroup || donor.bloodGroup,
      quantity: Number(emergencyForm.quantity),
      requestDate: today,
      status: 'pending',
      priority: 'emergency',
    })
    logAction('CREATE_EMERGENCY_REQUEST', donor.donorId, `Emergency request ${requestId} created`)
    setMessage('Emergency request submitted.')
    setShowEmergencyForm(false)
    setEmergencyForm(prev => ({ ...prev, quantity: 1 }))
    loadData()
  }

  const renderRequestsTable = (items: Request[]) => {
    if (items.length === 0) {
      return (
        <div className="empty-state">
          <p>No requests available right now.</p>
        </div>
      )
    }

    return (
      <table className="table">
        <thead>
          <tr>
            <th>Request</th>
            <th>Hospital</th>
            <th>Blood Group</th>
            <th>Quantity</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Request Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map(req => (
            <tr key={req.requestId}>
              <td><strong>{req.requestId}</strong></td>
              <td>{req.hospitalId}</td>
              <td>{req.bloodGroup}</td>
              <td>{req.quantity} units</td>
              <td>
                <span className={`status-badge status-${req.priority || 'normal'}`}>
                  {req.priority || 'normal'}
                </span>
              </td>
              <td>
                <span className={`status-badge status-${req.status}`}>
                  {req.status}
                </span>
              </td>
              <td>{new Date(req.requestDate).toLocaleDateString()}</td>
              <td>
                <button
                  className="btn btn-success"
                  onClick={() => handleDonate(req)}
                  disabled={!eligibleToDonate || req.status === 'fulfilled' || req.status === 'denied'}
                >
                  Donate
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  return (
    <div className="dashboard-section">
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!donor && (
        <div className="alert alert-info">
          Your donor profile is not fully synced yet. Please contact admin to verify your donor details.
        </div>
      )}

      <div className="dashboard-panels">
        <div className="dashboard-panel">
          <h3>Eligibility Check</h3>
          <p>Last Donation: <strong>{formatDate(donor?.lastDonationDate)}</strong></p>
          <p>Next Eligible: <strong>{nextEligibleDate ? nextEligibleDate.toLocaleDateString() : 'Now'}</strong></p>
          <span className={`status-pill ${eligibleToDonate ? 'ok' : 'wait'}`}>
            {eligibleToDonate ? 'Eligible to Donate' : `${daysRemaining} days remaining`}
          </span>
        </div>

        <div className="dashboard-panel">
          <h3>Donation Summary</h3>
          <div className="stat-grid">
            <div>
              <span>Total Donations</span>
              <strong>{donor?.totalDonations ?? 0}</strong>
            </div>
            <div>
              <span>Blood Group</span>
              <strong>{donor?.bloodGroup || '--'}</strong>
            </div>
            <div>
              <span>Matching Requests</span>
              <strong>{matchingRequests.length}</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Emergency Request</h3>
          <p>Submit an emergency blood request to the system.</p>
          <button className="btn btn-primary" onClick={() => setShowEmergencyForm(true)}>
            + New Emergency Request
          </button>
        </div>
      </div>

      {showEmergencyForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">Emergency Blood Request</div>
            <form onSubmit={handleEmergencySubmit}>
              <div className="form-group">
                <label>Hospital</label>
                {hospitals.length > 0 ? (
                  <select
                    value={emergencyForm.hospitalId}
                    onChange={e => setEmergencyForm({ ...emergencyForm, hospitalId: e.target.value })}
                    required
                  >
                    <option value="">Select hospital</option>
                    {hospitals.map(hospital => (
                      <option key={hospital.hospitalId} value={hospital.hospitalId}>
                        {hospital.name} ({hospital.hospitalId})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Enter hospital ID"
                    value={emergencyForm.hospitalId}
                    onChange={e => setEmergencyForm({ ...emergencyForm, hospitalId: e.target.value })}
                    required
                  />
                )}
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select
                  value={emergencyForm.bloodGroup}
                  onChange={e => setEmergencyForm({ ...emergencyForm, bloodGroup: e.target.value })}
                  required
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
                <label>Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={emergencyForm.quantity}
                  onChange={e => setEmergencyForm({ ...emergencyForm, quantity: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEmergencyForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger">
                  Submit Emergency
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <h2>🚨 Emergency Requests</h2>
        {renderRequestsTable(emergencyRequests)}
      </div>

      <div className="dashboard-section">
        <h2>✅ Matching Requests</h2>
        {renderRequestsTable(matchingRequests)}
      </div>

      <div className="dashboard-section">
        <h2>📋 All Requests</h2>
        {renderRequestsTable(openRequests)}
      </div>

      <div className="dashboard-section">
        <h2>🧾 Donation History</h2>
        {donationHistory.length === 0 ? (
          <div className="empty-state">
            <p>No donations recorded yet.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Request</th>
                <th>Hospital</th>
                <th>Blood Group</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {donationHistory.map(donation => (
                <tr key={donation.donationId}>
                  <td>{new Date(donation.donationDate).toLocaleDateString()}</td>
                  <td>{donation.requestId || 'Direct Donation'}</td>
                  <td>{donation.hospitalId}</td>
                  <td>{donation.bloodGroup}</td>
                  <td>{donation.quantity} units</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
export default Dashboard
