import { TOKEN_KEY, USER_KEY } from '../config'

export const tokenManager = {
  // Get token from localStorage
  getToken: () => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch (error) {
      console.error('Error retrieving token:', error)
      return null
    }
  },

  // Save token to localStorage
  setToken: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch (error) {
      console.error('Error saving token:', error)
    }
  },

  // Remove token from localStorage
  clearToken: () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch (error) {
      console.error('Error clearing token:', error)
    }
  },

  // Get user data from localStorage
  getUser: () => {
    try {
      const user = localStorage.getItem(USER_KEY)
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error('Error retrieving user:', error)
      return null
    }
  },

  // Save user data to localStorage
  setUser: (user) => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } catch (error) {
      console.error('Error saving user:', error)
    }
  },

  // Remove user data from localStorage
  clearUser: () => {
    try {
      localStorage.removeItem(USER_KEY)
    } catch (error) {
      console.error('Error clearing user:', error)
    }
  },

  // Clear all auth data
  clearAll: () => {
    tokenManager.clearToken()
    tokenManager.clearUser()
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!tokenManager.getToken()
  }
}

export default tokenManager
