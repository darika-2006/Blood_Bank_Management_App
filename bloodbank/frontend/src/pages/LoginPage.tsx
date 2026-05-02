import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { logAction } from '../services/NotificationService'
import './LoginPage.css'

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setError('')
  setLoading(true)

  try {
    const success = await login({ username, password }) // ✅ await

    if (success) {
      logAction('LOGIN', username, `${username} logged in successfully`)
      navigate('/')
    } else {
      setError('Invalid username or password')
    }
  } catch (err) {
    setError('An error occurred during login')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>🩸 Blood Bank Management</h1>
          <p>Secure Login</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-login"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px' }}>
          New donor?{' '}
          <span onClick={() => navigate('/register')}
            style={{ color: '#6c63ff', cursor: 'pointer', fontWeight: 'bold' }}>
            Register here
          </span>
        </p>



        <div className="login-footer">
          <h3>Demo Credentials</h3>
          <div className="credentials">
            <div className="credential-box admin">
              <strong>Admin</strong>
              <p>Username: admin</p>
              <p>Password: admin123</p>
              <span className="role-badge admin">Full Access</span>
            </div>
            <div className="credential-box hospital">
              <strong>Hospital</strong>
              <p>Username: hospital</p>
              <p>Password: hospital123</p>
              <span className="role-badge hospital">Limited Access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
