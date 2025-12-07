import { API_BASE_URL, ENDPOINTS } from '../config'
import { tokenManager } from '../utils/tokenManager'

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${tokenManager.getToken()}`
})

export const departmentService = {
  // Get all departments
  getDepartments: async (skip = 0, limit = 50) => {
    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.DEPARTMENTS.LIST}?skip=${skip}&limit=${limit}`,
      { headers: getHeaders() }
    )

    if (!response.ok) throw new Error('Failed to fetch departments')
    return await response.json()
  },

  // Get single department
  getDepartment: async (departmentId) => {
    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.DEPARTMENTS.GET(departmentId)}`,
      { headers: getHeaders() }
    )

    if (!response.ok) throw new Error('Failed to fetch department')
    return await response.json()
  },

  // Create department
  createDepartment: async (departmentData) => {
    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.DEPARTMENTS.CREATE}`,
      {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(departmentData)
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to create department')
    }
    return await response.json()
  },

  // Update department
  updateDepartment: async (departmentId, departmentData) => {
    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.DEPARTMENTS.UPDATE(departmentId)}`,
      {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(departmentData)
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to update department')
    }
    return await response.json()
  },

  // Delete department
  deleteDepartment: async (departmentId) => {
    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.DEPARTMENTS.DELETE(departmentId)}`,
      {
        method: 'DELETE',
        headers: getHeaders()
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to delete department')
    }
    return await response.json()
  }
}

export default departmentService
