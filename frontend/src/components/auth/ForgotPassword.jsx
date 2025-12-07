// # frontend/src/components/auth/ForgotPassword.jsx
import { useState } from 'react'
import { authService } from '../../services/authService'
import { validators } from '../../utils/validators'
import { ErrorAlert, SuccessAlert } from '../common/ErrorAlert'
import './Auth.css'

export const ForgotPassword = ({ onLoginClick }) => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleChange = (e) => {
    setEmail(e.target.value)
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validators.isValidEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    setError(null)

    try {
      await authService.forgotPassword(email)
      setSuccess('Password reset instructions sent to your email')
      setEmail('')
      
      setTimeout(() => {
        onLoginClick()
      }, 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Forgot Password</h2>
        <p className="auth-subtitle">Enter your email to reset your password</p>

        {error && <ErrorAlert error={error} onDismiss={() => setError(null)} />}
        {success && <SuccessAlert message={success} />}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="your.email@company.com"
              value={email}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="auth-links">
          <button 
            type="button" 
            className="link-btn"
            onClick={onLoginClick}
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
