// # frontend/src/components/auth/SignUp.jsx
import { useState } from 'react'
import { authService } from '../../services/authService'
import { validators, validationSchemas } from '../../utils/validators'
import { ErrorAlert, SuccessAlert } from '../common/ErrorAlert'
import './Auth.css'

export const SignUp = ({ onLoginClick }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    employeeId: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError(null)
    setFieldErrors((prev) => ({ ...prev, [name]: null }))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!validators.isValidName(formData.name)) {
      newErrors.name = 'Name must be at least 2 characters'
    }

    if (!validators.isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }

    if (!validators.isStrongPassword(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (!formData.employeeId) {
      newErrors.employeeId = 'Employee ID is required'
    }

    setFieldErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    setError(null)

    try {
      await authService.signup(
        formData.name,
        formData.email,
        formData.password,
        parseInt(formData.employeeId)
      )
      setSuccess('Account created! Please sign in.')
      setFormData({ name: '', email: '', password: '', confirmPassword: '', employeeId: '' })
      
      setTimeout(() => {
        onLoginClick()
      }, 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join Project Governance</p>

        {error && <ErrorAlert error={error} onDismiss={() => setError(null)} />}
        {success && <SuccessAlert message={success} />}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              className={fieldErrors.name ? 'error' : ''}
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="john@company.com"
              value={formData.email}
              onChange={handleChange}
              className={fieldErrors.email ? 'error' : ''}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="employeeId">Employee ID *</label>
            <input
              id="employeeId"
              type="number"
              name="employeeId"
              placeholder="12345"
              value={formData.employeeId}
              onChange={handleChange}
              className={fieldErrors.employeeId ? 'error' : ''}
            />
            {fieldErrors.employeeId && <span className="field-error">{fieldErrors.employeeId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className={fieldErrors.password ? 'error' : ''}
            />
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            <small className="password-hint">Min 8 chars, uppercase, lowercase, number, special char</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={fieldErrors.confirmPassword ? 'error' : ''}
            />
            {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? 
            <button 
              type="button"
              className="link-btn"
              onClick={onLoginClick}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignUp
