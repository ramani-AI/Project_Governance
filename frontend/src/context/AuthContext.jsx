import { createContext, useState, useCallback, useEffect } from 'react'
import { tokenManager } from '../utils/tokenManager'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize auth state from localStorage
  useEffect(() => {
    const savedToken = tokenManager.getToken()
    const savedUser = tokenManager.getUser()

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(savedUser)
    }
    setIsLoading(false)
  }, [])

  const login = useCallback((userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    tokenManager.setToken(authToken)
    tokenManager.setUser(userData)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    tokenManager.clearAll()
  }, [])

  const updateUser = useCallback((userData) => {
    setUser(userData)
    tokenManager.setUser(userData)
  }, [])

  const isAuthenticated = !!token && !!user

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    updateUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
