import React, { useState } from 'react'
import axios from 'axios'
import './Login.css'

function Login({ apiBase, onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await axios.post(`${apiBase}/login`, { username, password })
      const name = res.data?.username || username
      onSuccess(name)
    } catch (err) {
      const msg = err.response?.status === 401
        ? 'Invalid username or password'
        : 'Login failed. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-avatar-container">
          <img 
            src="/assets/rakesh-store-logo.png"
            alt="STORE Logo" 
            className="login-avatar"
            onError={(e) => {
              console.error('Failed to load logo image. Please ensure the file exists at: frontend/public/assets/rakesh-store-logo.png');
              e.target.style.display = 'none';
            }}
          />
        </div>
        <h1 className="login-title">Operator Login</h1>
        <p className="login-subtitle">Please sign in to continue</p>

        {error && <div className="login-error">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-label" htmlFor="login-username">Username</label>
          <input
            id="login-username"
            className="login-input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder=""
            autoComplete="username"
            required
          />

          <label className="login-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="login-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder=""
            autoComplete="current-password"
            required
          />

          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

      </div>
    </div>
  )
}

export default Login

