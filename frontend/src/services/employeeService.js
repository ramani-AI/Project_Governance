// frontend/src/services/employeeService.js

import { API_BASE_URL, ENDPOINTS } from '../config'
import { tokenManager } from '../utils/tokenManager'

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${tokenManager.getToken()}`
})

export const employeeService = {
  // Get all employees (fetches all records by default)
  getEmployees: async (skip = 0, limit = 10000) => {
    try {
      console.log(`🔵 Fetching employees: skip=${skip}, limit=${limit}`)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.LIST}?skip=${skip}&limit=${limit}`,
        { headers: getHeaders() }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to fetch employees:', errorData)
        throw new Error(errorData.detail || `Failed to fetch employees (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ Employees fetched successfully:', data.total, 'total,', data.items.length, 'returned')
      return data
    } catch (error) {
      console.error('❌ Error in getEmployees:', error)
      throw error
    }
  },

  // Get ALL employees without pagination (alternative method)
  getAllEmployees: async () => {
    try {
      console.log('🔵 Fetching ALL employees (no pagination)')
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.LIST}?skip=0&limit=10000`,
        { headers: getHeaders() }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to fetch all employees:', errorData)
        throw new Error(errorData.detail || `Failed to fetch all employees (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ All employees fetched successfully:', data.total, 'employees')
      return data.items  // Return just the items array
    } catch (error) {
      console.error('❌ Error in getAllEmployees:', error)
      throw error
    }
  },

  // Get single employee
  getEmployee: async (employeeId) => {
    try {
      console.log(`🔵 Fetching employee: ${employeeId}`)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.GET(employeeId)}`,
        { headers: getHeaders() }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to fetch employee:', errorData)
        throw new Error(errorData.detail || `Failed to fetch employee (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ Employee fetched successfully:', data)
      return data
    } catch (error) {
      console.error('❌ Error in getEmployee:', error)
      throw error
    }
  },

  // Create employee
  createEmployee: async (employeeData) => {
    try {
      console.log('🔵 Creating employee with data:', employeeData)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.CREATE}`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(employeeData)
        }
      )
      
      if (!response.ok) {
        let errorData
        try {
          errorData = await response.json()
        } catch (parseError) {
          // If response is not JSON, create a generic error
          errorData = { 
            detail: `Server error (${response.status}): ${response.statusText}`,
            status: response.status 
          }
        }
        
        console.error('❌ Failed to create employee:', errorData)
        
        // Provide more specific error messages
        if (response.status === 500) {
          throw new Error(
            errorData.detail || 
            'Database error: Please ensure the Employee table trigger configuration is correct. Contact administrator if issue persists.'
          )
        } else if (response.status === 400) {
          throw new Error(errorData.detail || 'Invalid employee data')
        } else if (response.status === 422) {
          const validationErrors = errorData.detail?.map(err => 
            `${err.loc?.join('.')}: ${err.msg}`
          ).join(', ') || 'Validation error'
          throw new Error(validationErrors)
        } else {
          throw new Error(errorData.detail || `Failed to create employee (${response.status})`)
        }
      }
      
      const data = await response.json()
      console.log('✅ Employee created successfully:', data)
      return data
    } catch (error) {
      console.error('❌ Error in createEmployee:', error)
      throw error
    }
  },

  // Update employee
  updateEmployee: async (employeeId, employeeData) => {
    try {
      console.log(`🔵 Updating employee ${employeeId} with data:`, employeeData)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.UPDATE(employeeId)}`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(employeeData)
        }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to update employee:', errorData)
        
        if (response.status === 500) {
          throw new Error(
            errorData.detail || 
            'Database error: Please ensure the Employee table trigger configuration is correct.'
          )
        }
        
        throw new Error(errorData.detail || `Failed to update employee (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ Employee updated successfully:', data)
      return data
    } catch (error) {
      console.error('❌ Error in updateEmployee:', error)
      throw error
    }
  },

  // Delete employee
  deleteEmployee: async (employeeId) => {
    try {
      console.log(`🔵 Deleting employee: ${employeeId}`)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.DELETE(employeeId)}`,
        {
          method: 'DELETE',
          headers: getHeaders()
        }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to delete employee:', errorData)
        throw new Error(errorData.detail || `Failed to delete employee (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ Employee deleted successfully:', data)
      return data
    } catch (error) {
      console.error('❌ Error in deleteEmployee:', error)
      throw error
    }
  },

  // Get employees by department
  getEmployeesByDepartment: async (departmentId) => {
    try {
      console.log(`🔵 Fetching employees for department: ${departmentId}`)
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.EMPLOYEES.BY_DEPARTMENT(departmentId)}`,
        { headers: getHeaders() }
      )
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ Failed to fetch employees by department:', errorData)
        throw new Error(errorData.detail || `Failed to fetch employees by department (${response.status})`)
      }
      
      const data = await response.json()
      console.log('✅ Employees by department fetched successfully:', data.length)
      return data
    } catch (error) {
      console.error('❌ Error in getEmployeesByDepartment:', error)
      throw error
    }
  }
}

export default employeeService
