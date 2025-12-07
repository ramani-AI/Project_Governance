import { useState, useCallback } from 'react'
import axios from 'axios'
import { tokenManager } from '../utils/tokenManager'
import { API_BASE_URL } from '../config'

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (endpoint, method = 'GET', data = null) => {
    setLoading(true)
    setError(null)

    try {
      const config = {
        method,
        url: `${API_BASE_URL}${endpoint}`,
        headers: {
          'Content-Type': 'application/json'
        }
      }

      // Add token if available
      const token = tokenManager.getToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }

      // Add data for non-GET requests
      if (data && method !== 'GET') {
        config.data = data
      } else if (data && method === 'GET') {
        config.params = data
      }

      const response = await axios(config)
      setLoading(false)
      return response.data

    } catch (err) {
      const errorMessage = err.response?.data?.detail || 
                          err.response?.data?.message ||
                          err.message || 
                          'An error occurred'
      setError(errorMessage)
      setLoading(false)
      throw err
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    request,
    loading,
    error,
    clearError
  }
}

export default useApi
