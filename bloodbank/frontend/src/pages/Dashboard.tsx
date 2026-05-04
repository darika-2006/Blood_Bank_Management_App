import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { BloodUnit } from '../models/BloodUnit'
import { Donation } from '../models/Donation'
import { Donor } from '../models/Donor'
import { Hospital } from '../models/Hospital'
import { Request } from '../models/Request'
import {
  completeDonationByHospital,
  listDonations,
  listPendingForHospital,
  pledgeForRequest,
  rejectDonationByHospital,
} from '../services/DonationService'
import { listDonors } from '../services/donorService'
import { listHospitals } from '../services/HospitalService'
import { listInventory } from '../services/InventoryService'
import { logAction } from '../services/NotificationService'
import { createRequest, listRequests } from '../services/RequestService'
import { donorCanSatisfyRequest } from '../utils/bloodCompatibility'
import './Dashboard.css'

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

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

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-welcome">
        <div className="welcome-header">
          <h1>Welcome, {user?.name}!</h1>
          <p className="role-info">
            Role: <span className={`role-badge ${roleClassMap[user?.role || 'DONOR'] || 'donor'}`}>
              {roleLabelMap[user?.role || ''] || user?.role || 'Unknown'}
            </span>
          </p>
        </div>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      {(user?.role === 'ADMIN' || user?.role === 'BLOOD_BANK_STAFF') && <AdminDashboard />}
      {(user?.role === 'HOSPITAL_ADMIN' || user?.role === 'HOSPITAL_STAFF') && <HospitalDashboard />}
      {user?.role === 'DONOR' && <DonorDashboard />}
    </div>
  )
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate()
  const [donors, setDonors] = useState<Donor[]>([])
  const [requests, setRequests] = useState<Request[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [inventory, setInventory] = useState<BloodUnit[]>([])

  useEffect(() => {
    Promise.all([listDonors(), listRequests(), listHospitals(), listInventory()]).then(
      ([donorData, requestData, hospitalData, inventoryData]) => {
        setDonors(donorData)
        setRequests(requestData)
        setHospitals(hospitalData)
        setInventory(inventoryData)
      }
    )
  }, [])

  const availableUnits = inventory.filter(unit => unit.status === 'available').reduce((sum, unit) => sum + unit.quantity, 0)
  const pendingRequests = requests.filter(req => req.status === 'pending')
  const emergencyRequests = requests.filter(req => req.priority === 'emergency' && req.status !== 'fulfilled')
  const lowStock = inventory.filter(unit => unit.status === 'available' && unit.quantity <= 4)
  const expiringSoon = inventory.filter(unit => {
    if (!unit.expiryDate || unit.status !== 'available') return false
    return (new Date(`${unit.expiryDate}T00:00:00`).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 10
  })

  return (
    <div className="dashboard-section">
      <div className="dashboard-panels">
        <div className="dashboard-panel">
          <h3>Network Overview</h3>
          <div className="stat-grid">
            <div><span>Donors</span><strong>{donors.length}</strong></div>
            <div><span>Hospitals</span><strong>{hospitals.length}</strong></div>
            <div><span>Units Ready</span><strong>{availableUnits}</strong></div>
          </div>
        </div>
        <div className="dashboard-panel">
          <h3>Request Queue</h3>
          <div className="stat-grid">
            <div><span>Pending</span><strong>{pendingRequests.length}</strong></div>
            <div><span>Emergency</span><strong>{emergencyRequests.length}</strong></div>
            <div><span>Fulfilled</span><strong>{requests.filter(req => req.status === 'fulfilled').length}</strong></div>
          </div>
        </div>
        <div className="dashboard-panel">
          <h3>Stock Attention</h3>
          <p><strong>{lowStock.length}</strong> blood entries are low stock.</p>
          <p><strong>{expiringSoon.length}</strong> entries expire within 10 days.</p>
          <button className="btn btn-primary" onClick={() => navigate('/inventory')}>Review Inventory</button>
        </div>
      </div>
      <div className="dashboard-actions">
        <button className="btn btn-secondary" onClick={() => navigate('/donors')}>Manage Donors</button>
        <button className="btn btn-secondary" onClick={() => navigate('/hospitals')}>Manage Hospitals</button>
        <button className="btn btn-secondary" onClick={() => navigate('/requests')}>Process Requests</button>
        <button className="btn btn-secondary" onClick={() => navigate('/activity-log')}>Audit Log</button>
      </div>
    </div>
  )
}

const HospitalDashboard: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [requests, setRequests] = useState<Request[]>([])
  const [inventory, setInventory] = useState<BloodUnit[]>([])
  const [pendingPledges, setPendingPledges] = useState<Donation[]>([])
  const [pledgeMessage, setPledgeMessage] = useState('')
  const [pledgeError, setPledgeError] = useState('')

  const refreshHospitalData = async () => {
    const [requestData, inventoryData, pledgeData] = await Promise.all([
      listRequests(),
      listInventory(),
      listPendingForHospital().catch(() => [] as Donation[]),
    ])
    setRequests(requestData)
    setInventory(inventoryData)
    setPendingPledges(pledgeData)
  }

  useEffect(() => {
    refreshHospitalData()
  }, [])

  const hospitalCode = user?.hospitalId ? `H${String(user.hospitalId).padStart(3, '0')}` : ''
  const hospitalRequests = hospitalCode ? requests.filter(req => req.hospitalId === hospitalCode || req.hospitalId === String(user?.hospitalId)) : requests
  const availableGroups = new Set(inventory.filter(unit => unit.status === 'available' && unit.quantity > 0).map(unit => unit.bloodGroup))

  const handleCompletePledge = async (donationId: string) => {
    setPledgeError('')
    setPledgeMessage('')
    if (!confirm('Confirm that this donor completed the physical donation at your facility?')) return
    try {
      await completeDonationByHospital(donationId)
      setPledgeMessage('Donation confirmed. The donor profile was updated.')
      await refreshHospitalData()
    } catch (e: unknown) {
      setPledgeError(e instanceof Error ? e.message : 'Could not confirm donation')
    }
  }

  const handleRejectPledge = async (donationId: string) => {
    setPledgeError('')
    setPledgeMessage('')
    if (!confirm('Reject this pledge? The donor will not receive credit.')) return
    try {
      await rejectDonationByHospital(donationId)
      setPledgeMessage('Pledge was rejected.')
      await refreshHospitalData()
    } catch (e: unknown) {
      setPledgeError(e instanceof Error ? e.message : 'Could not reject pledge')
    }
  }

  return (
    <div className="dashboard-section">
      <div className="dashboard-panels">
        <div className="dashboard-panel">
          <h3>Hospital Requests</h3>
          <div className="stat-grid">
            <div><span>Pending</span><strong>{hospitalRequests.filter(req => req.status === 'pending').length}</strong></div>
            <div><span>Approved</span><strong>{hospitalRequests.filter(req => req.status === 'approved').length}</strong></div>
            <div><span>Emergency</span><strong>{hospitalRequests.filter(req => req.priority === 'emergency' && req.status !== 'fulfilled').length}</strong></div>
          </div>
        </div>
        <div className="dashboard-panel">
          <h3>Blood Availability</h3>
          <p><strong>{availableGroups.size}</strong> blood groups currently available.</p>
          <p>Total stock: <strong>{inventory.filter(unit => unit.status === 'available').reduce((sum, unit) => sum + unit.quantity, 0)}</strong> units.</p>
          <button className="btn btn-primary" onClick={() => navigate('/inventory')}>View Inventory</button>
        </div>
        <div className="dashboard-panel">
          <h3>Next Step</h3>
          <p>Create a request, then monitor approval and fulfillment from one queue.</p>
          <button className="btn btn-danger" onClick={() => navigate('/requests')}>Create Request</button>
        </div>
      </div>

      {pledgeError && <div className="alert alert-error">{pledgeError}</div>}
      {pledgeMessage && <div className="alert alert-success">{pledgeMessage}</div>}

      <h2>Pending donor pledges</h2>
      <p style={{ color: '#a8b3cf', marginTop: 0 }}>Confirm only after the donor has physically donated at your hospital.</p>
      {pendingPledges.length === 0 ? (
        <div className="empty-state"><p>No pending pledges.</p></div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Pledge ID</th>
              <th>Donor</th>
              <th>Blood (donor)</th>
              <th>Request</th>
              <th>Qty</th>
              <th>Pledged</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingPledges.map(p => (
              <tr key={p.donationId}>
                <td><strong>{p.donationId}</strong></td>
                <td>{p.donorName}</td>
                <td>{p.bloodGroup}</td>
                <td>{p.requestId || '—'}</td>
                <td>{p.quantity}</td>
                <td>{p.consentAt ? new Date(p.consentAt).toLocaleString() : new Date(p.donationDate).toLocaleDateString()}</td>
                <td>
                  <div className="table-actions">
                    <button type="button" className="btn btn-success" onClick={() => handleCompletePledge(p.donationId)}>Confirm completed</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleRejectPledge(p.donationId)}>Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Recent Requests</h2>
      {hospitalRequests.length === 0 ? (
        <div className="empty-state"><p>No requests created yet.</p></div>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Request</th><th>Blood Group</th><th>Quantity</th><th>Status</th><th>Priority</th><th>Date</th></tr>
          </thead>
          <tbody>
            {hospitalRequests.slice(0, 5).map(req => (
              <tr key={req.requestId}>
                <td><strong>{req.requestId}</strong></td>
                <td>{req.bloodGroup}</td>
                <td>{req.quantity} units</td>
                <td><span className={`status-badge status-${req.status}`}>{req.status}</span></td>
                <td><span className={`status-badge status-${req.priority || 'normal'}`}>{req.priority || 'normal'}</span></td>
                <td>{new Date(req.requestDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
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
  const [emergencyForm, setEmergencyForm] = useState({ hospitalId: '', bloodGroup: '', quantity: 1 })
  const [pledgeTarget, setPledgeTarget] = useState<Request | null>(null)
  const [consentChecked, setConsentChecked] = useState(false)
  const [pledgeSubmitting, setPledgeSubmitting] = useState(false)

  const loadData = async () => {
    const [requestData, hospitalData, donorData, donationData] = await Promise.all([
      listRequests(),
      listHospitals(),
      listDonors(),
      listDonations(),
    ])
    const donorRecord = donorData.find(record => record.email?.toLowerCase() === user?.email?.toLowerCase()) || null
    setRequests(requestData)
    setHospitals(hospitalData)
    setDonor(donorRecord)
    setDonations(donationData.filter(donation => donation.donorEmail?.toLowerCase() === user?.email?.toLowerCase()))
  }

  useEffect(() => { loadData() }, [user])
  useEffect(() => {
    if (donor && !emergencyForm.bloodGroup) {
      setEmergencyForm(prev => ({ ...prev, bloodGroup: donor.bloodGroup }))
    }
  }, [donor, emergencyForm.bloodGroup])

  const lastDonation = donor?.lastDonationDate ? new Date(`${donor.lastDonationDate}T00:00:00`) : null
  const daysSinceDonation = lastDonation ? Math.floor((Date.now() - lastDonation.getTime()) / (1000 * 60 * 60 * 24)) : null
  const eligibleToDonate = !lastDonation || (daysSinceDonation ?? 0) >= 56
  const nextEligibleDate = lastDonation ? new Date(lastDonation.getTime() + 56 * 24 * 60 * 60 * 1000) : null
  const daysRemaining = lastDonation ? Math.max(0, 56 - (daysSinceDonation ?? 0)) : 0
  const formatDate = (value?: string | null) => value ? new Date(`${value}T00:00:00`).toLocaleDateString() : 'Never'

  const sortedRequests = useMemo(() => [...requests].sort((a, b) => {
    const aPriority = a.priority === 'emergency' ? 0 : 1
    const bPriority = b.priority === 'emergency' ? 0 : 1
    if (aPriority !== bPriority) return aPriority - bPriority
    return new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()
  }), [requests])
  const openRequests = useMemo(() => sortedRequests.filter(req => req.status === 'pending' || req.status === 'approved'), [sortedRequests])
  const compatibleRequests = useMemo(
    () =>
      donor ? openRequests.filter(req => donorCanSatisfyRequest(donor.bloodGroup, req.bloodGroup)) : [],
    [donor, openRequests],
  )
  const emergencyRequests = useMemo(
    () => compatibleRequests.filter(req => req.priority === 'emergency'),
    [compatibleRequests],
  )
  const otherCompatibleRequests = useMemo(
    () => compatibleRequests.filter(req => req.priority !== 'emergency'),
    [compatibleRequests],
  )
  const pendingPledges = useMemo(
    () => donations.filter(d => d.status === 'PENDING_APPROVAL'),
    [donations],
  )
  const donationHistory = useMemo(() => {
    const completed = donations.filter(d => !d.status || d.status === 'COMPLETED')
    return [...completed].sort((a, b) => new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime())
  }, [donations])

  const hospitalName = (id: string) => hospitals.find(h => h.hospitalId === id)?.name ?? id

  const openPledgeModal = (request: Request) => {
    setMessage('')
    setError('')
    setConsentChecked(false)
    if (!donor) {
      setError('Donor profile not found. Please contact admin to complete your profile.')
      return
    }
    if (!eligibleToDonate) {
      setError(`You can pledge again after ${daysRemaining} more day(s) (56-day interval).`)
      return
    }
    setPledgeTarget(request)
  }

  const submitPledge = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pledgeTarget || !donor) return
    if (!consentChecked) {
      setError('Please read and accept the consent statement.')
      return
    }
    setPledgeSubmitting(true)
    setError('')
    setMessage('')
    try {
      await pledgeForRequest(pledgeTarget.requestId)
      await logAction('DONATION_PLEDGE', donor.donorId, `Pledged for request ${pledgeTarget.requestId} (${pledgeTarget.hospitalId})`)
      setMessage('Your pledge was submitted. It will appear in your history only after the hospital confirms your donation.')
      setPledgeTarget(null)
      await loadData()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not submit pledge. Try again or contact support.')
    } finally {
      setPledgeSubmitting(false)
    }
  }

  const handleEmergencySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!donor) return setError('Donor profile not found. Please contact admin to complete your profile.')

    const requestId = `ER${Date.now()}`
    await createRequest({
      requestId,
      hospitalId: emergencyForm.hospitalId,
      bloodGroup: emergencyForm.bloodGroup || donor.bloodGroup,
      quantity: Number(emergencyForm.quantity),
      requestDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      priority: 'emergency',
    })
    await logAction('CREATE_EMERGENCY_REQUEST', donor.donorId, `Emergency request ${requestId} created`)
    setMessage('Emergency request submitted.')
    setShowEmergencyForm(false)
    setEmergencyForm(prev => ({ ...prev, quantity: 1 }))
    await loadData()
  }

  const renderRequestsTable = (items: Request[]) =>
    items.length === 0 ? (
      <div className="empty-state"><p>No requests available right now.</p></div>
    ) : (
      <table className="table">
        <thead>
          <tr><th>Request</th><th>Hospital</th><th>Needed</th><th>Your type</th><th>Quantity</th><th>Priority</th><th>Status</th><th>Request Date</th><th>Action</th></tr>
        </thead>
        <tbody>
          {items.map(req => {
            const canAct = Boolean(donor && eligibleToDonate && req.status !== 'fulfilled' && req.status !== 'denied')
            return (
              <tr key={req.requestId}>
                <td><strong>{req.requestId}</strong></td>
                <td>{hospitalName(req.hospitalId)}</td>
                <td>{req.bloodGroup}</td>
                <td>{donor?.bloodGroup ?? '—'}</td>
                <td>{req.quantity} units</td>
                <td><span className={`status-badge status-${req.priority || 'normal'}`}>{req.priority || 'normal'}</span></td>
                <td><span className={`status-badge status-${req.status}`}>{req.status}</span></td>
                <td>{new Date(req.requestDate).toLocaleDateString()}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => openPledgeModal(req)}
                    disabled={!canAct}
                    title={!donor ? 'Profile required' : !eligibleToDonate ? `Wait ${daysRemaining} day(s)` : 'Offer to donate'}
                  >
                    Offer to donate
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )

  return (
    <div className="dashboard-section">
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      {!donor && <div className="alert alert-info">Your donor profile is not fully synced yet. Please contact admin to verify your donor details.</div>}

      <div className="dashboard-panels">
        <div className="dashboard-panel">
          <h3>Eligibility Check</h3>
          <p>Last Donation: <strong>{formatDate(donor?.lastDonationDate)}</strong></p>
          <p>Next Eligible: <strong>{nextEligibleDate ? nextEligibleDate.toLocaleDateString() : 'Now'}</strong></p>
          <span className={`status-pill ${eligibleToDonate ? 'ok' : 'wait'}`}>{eligibleToDonate ? 'Eligible to Donate' : `${daysRemaining} days remaining`}</span>
        </div>
        <div className="dashboard-panel">
          <h3>Donation Summary</h3>
          <div className="stat-grid">
            <div><span>Total Donations</span><strong>{donor?.totalDonations ?? 0}</strong></div>
            <div><span>Blood Group</span><strong>{donor?.bloodGroup || '--'}</strong></div>
            <div><span>Compatible requests</span><strong>{compatibleRequests.length}</strong></div>
          </div>
        </div>
        <div className="dashboard-panel">
          <h3>Emergency Request</h3>
          <p>Submit an emergency blood request to the system.</p>
          <button className="btn btn-primary" onClick={() => setShowEmergencyForm(true)}>+ New Emergency Request</button>
        </div>
      </div>

      {pledgeTarget && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">Consent — willingness to donate</div>
            <form onSubmit={submitPledge}>
              <p style={{ color: '#a8b3cf', lineHeight: 1.5 }}>
                You are registering willingness to donate blood for hospital <strong>{hospitalName(pledgeTarget.hospitalId)}</strong> ({pledgeTarget.hospitalId})
                for request <strong>{pledgeTarget.requestId}</strong>. Blood needed: <strong>{pledgeTarget.bloodGroup}</strong>.
                Your donation will count only after this hospital confirms you completed the donation in person.
              </p>
              <div className="form-group">
                <label style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={e => setConsentChecked(e.target.checked)}
                  />
                  <span>I understand and consent to share this pledge with the hospital listed above.</span>
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPledgeTarget(null)} disabled={pledgeSubmitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={pledgeSubmitting || !consentChecked}>
                  {pledgeSubmitting ? 'Submitting…' : 'Submit pledge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEmergencyForm && (
        <div className="modal open">
          <div className="modal-content">
            <div className="modal-header">Emergency Blood Request</div>
            <form onSubmit={handleEmergencySubmit}>
              <div className="form-group">
                <label>Hospital</label>
                <select value={emergencyForm.hospitalId} onChange={e => setEmergencyForm({ ...emergencyForm, hospitalId: e.target.value })} required>
                  <option value="">Select hospital</option>
                  {hospitals.map(hospital => <option key={hospital.hospitalId} value={hospital.hospitalId}>{hospital.name} ({hospital.hospitalId})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select value={emergencyForm.bloodGroup} onChange={e => setEmergencyForm({ ...emergencyForm, bloodGroup: e.target.value })} required>
                  <option value="">Select</option>
                  {bloodGroups.map(group => <option key={group} value={group}>{group}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" min={1} value={emergencyForm.quantity} onChange={e => setEmergencyForm({ ...emergencyForm, quantity: Number(e.target.value) })} required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEmergencyForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-danger">Submit Emergency</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="dashboard-section"><h2>Emergency requests you can fulfill</h2>{renderRequestsTable(emergencyRequests)}</div>
      <div className="dashboard-section"><h2>Other compatible requests</h2>{renderRequestsTable(otherCompatibleRequests)}</div>

      <div className="dashboard-section">
        <h2>Pending pledges</h2>
        {pendingPledges.length === 0 ? (
          <div className="empty-state"><p>No pledges awaiting hospital confirmation.</p></div>
        ) : (
          <table className="table">
            <thead><tr><th>Pledge</th><th>Hospital</th><th>Request</th><th>Status</th></tr></thead>
            <tbody>
              {pendingPledges.map(p => (
                <tr key={p.donationId}>
                  <td><strong>{p.donationId}</strong></td>
                  <td>{hospitalName(p.hospitalId)}</td>
                  <td>{p.requestId || '—'}</td>
                  <td><span className="status-badge status-pending">Awaiting hospital</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="dashboard-section">
        <h2>Donation History</h2>
        {donationHistory.length === 0 ? (
          <div className="empty-state"><p>No donations recorded yet.</p></div>
        ) : (
          <table className="table">
            <thead><tr><th>Date</th><th>Request</th><th>Hospital</th><th>Blood Group</th><th>Quantity</th></tr></thead>
            <tbody>
              {donationHistory.map(donation => (
                <tr key={donation.donationId}>
                  <td>{new Date(donation.donationDate).toLocaleDateString()}</td>
                  <td>{donation.requestId || 'Direct Donation'}</td>
                  <td>{hospitalName(donation.hospitalId)}</td>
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
