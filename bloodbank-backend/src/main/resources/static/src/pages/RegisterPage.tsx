import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createDonor, listDonors } from '../services/donorService'
import './LoginPage.css'

const RegisterPage: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: '',
    bloodGroup: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('http://localhost:9090/api/auth/register/donor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          age: parseInt(form.age),
          gender: form.gender,
          bloodGroup: form.bloodGroup,
          phone: form.phone,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Registration failed')
      } else {
        const existingDonor = listDonors().find(
          donor => donor.email?.toLowerCase() === form.email.toLowerCase()
        )
        if (!existingDonor) {
          createDonor({
            donorId: `D${Date.now()}`,
            name: form.name,
            age: parseInt(form.age),
            gender: form.gender,
            bloodGroup: form.bloodGroup,
            contactNumber: form.phone,
            email: form.email,
            lastDonationDate: null,
            totalDonations: 0,
          })
        }
        setSuccess('Registration successful! You can now login.')
        setTimeout(() => navigate('/login'), 2000)
      }
    } catch {
      setError('Could not connect to server. Make sure backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box" style={{ maxWidth: '500px' }}>
        <div className="login-header">
          <h1>🩸 Donor Registration</h1>
          <p>Create your donor account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert" style={{ background: '#d4edda', color: '#155724', border: '1px solid #c3e6cb', padding: '10px', borderRadius: '4px', marginBottom: '16px' }}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" type="text" placeholder="Enter your full name"
              value={form.name} onChange={handleChange} required disabled={loading} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Age</label>
              <input name="age" type="number" placeholder="Age" min="18" max="65"
                value={form.age} onChange={handleChange} required disabled={loading} />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} required disabled={loading}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px' }}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Blood Group</label>
            <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} required disabled={loading}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px' }}>
              <option value="">Select Blood Group</option>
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
            <label>Phone Number</label>
            <input name="phone" type="tel" placeholder="Enter phone number"
              value={form.phone} onChange={handleChange} required disabled={loading} />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" placeholder="Enter your email"
              value={form.email} onChange={handleChange} required disabled={loading} />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Min 6 characters"
              value={form.password} onChange={handleChange} required disabled={loading} />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input name="confirmPassword" type="password" placeholder="Repeat password"
              value={form.confirmPassword} onChange={handleChange} required disabled={loading} />
          </div>

          <button type="submit" className="btn btn-login" disabled={loading}>
            {loading ? 'Registering...' : 'Register as Donor'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px' }}>
          Already have an account?{' '}
          <span onClick={() => navigate('/login')}
            style={{ color: '#6c63ff', cursor: 'pointer', fontWeight: 'bold' }}>
            Login here
          </span>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage