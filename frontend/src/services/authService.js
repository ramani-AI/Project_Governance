// # frontend/src/services/authService.js
import { API_BASE_URL, ENDPOINTS } from '../config'
import { tokenManager } from '../utils/tokenManager'

export const authService = {
  // Login user
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH.LOGIN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Email: email, Password: password })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Login failed')
    }

    const data = await response.json()
    return {
      user: data.User,
      token: data.AccessToken
    }
  },

  // Sign up new user
  signup: async (name, email, password, employeeId) => {
    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH.SIGNUP}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Name: name,
        Email: email,
        Password: password,
        EmployeeID: employeeId
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Signup failed')
    }

    return await response.json()
  },

  // Change password
  changePassword: async (oldPassword, newPassword) => {
    const token = tokenManager.getToken()
    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH.CHANGE_PASSWORD}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        OldPassword: oldPassword,
        NewPassword: newPassword
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Password change failed')
    }

    return await response.json()
  },

  // Request password reset
  forgotPassword: async (email) => {
    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH.FORGOT_PASSWORD}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Email: email })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Password reset request failed')
    }

    return await response.json()
  },

  // Activate user
  activateUser: async (userId) => {
    const token = tokenManager.getToken()
    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH.ACTIVATE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ user_id: userId })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'User activation failed')
    }

    return await response.json()
  }
}

export default authService
