// frontend/src/services/assignmentService.js

import axios from 'axios';
import { tokenManager } from '../utils/tokenManager';

const API_URL = 'http://localhost:8000/api/v1';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${tokenManager.getToken()}`
});

// Configure axios defaults
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Add axios interceptor to include auth token
axios.interceptors.request.use(
  (config) => {
    const token = tokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const assignmentService = {
  // ✅ NEW: Get open positions (EmployeeID = NULL)
  getOpenPositions: async (skip = 0, limit = 1000) => {
    console.log('🔵 Fetching open positions (EmployeeID = NULL)...');
    try {
      const response = await axios.get(
        `${API_URL}/assignments/open-positions?skip=${skip}&limit=${limit}`
      );
      console.log('✅ Open positions fetched:', response.data.length, 'positions');
      console.log('📊 Sample data:', response.data[0]);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching open positions:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get all assignments
  getAllAssignments: async (skip = 0, limit = 1000) => {
    console.log('🔵 Fetching all assignments...');
    try {
      const response = await axios.get(
        `${API_URL}/assignments?skip=${skip}&limit=${limit}`
      );
      console.log('✅ All assignments fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching all assignments:', error);
      throw error;
    }
  },

  // Get all assignments for a specific project
  getAssignmentsByProject: async (projectId) => {
    console.log('🔵 Fetching assignments for project:', projectId);
    try {
      const response = await axios.get(
        `${API_URL}/assignments/project/${projectId}`
      );
      console.log('✅ Project assignments fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching project assignments:', error);
      throw error;
    }
  },

  // Get all assignments for a specific employee
  getAssignmentsByEmployee: async (employeeId) => {
    console.log('🔵 Fetching assignments for employee:', employeeId);
    try {
      const response = await axios.get(
        `${API_URL}/assignments/employee/${employeeId}`
      );
      console.log('✅ Employee assignments fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching employee assignments:', error);
      throw error;
    }
  },

  // Get employee total allocation
  getEmployeeTotalAllocation: async (employeeId) => {
    console.log('🔵 Fetching total allocation for employee:', employeeId);
    try {
      const response = await axios.get(
        `${API_URL}/assignments/employee/${employeeId}/total-allocation`
      );
      console.log('✅ Employee allocation:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching employee allocation:', error);
      throw error;
    }
  },

  // Create a new assignment
  createAssignment: async (assignmentData) => {
    console.log('🔵 Creating assignment:', assignmentData);
    try {
      const response = await axios.post(
        `${API_URL}/assignments`,
        assignmentData
      );
      console.log('✅ Assignment created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creating assignment:', error.response?.data || error.message);
      throw error;
    }
  },

  // Update an assignment by assignment ID
  updateAssignment: async (assignmentId, updateData) => {
    console.log('🔵 Updating assignment:', assignmentId, updateData);
    try {
      const response = await axios.put(
        `${API_URL}/assignments/${assignmentId}`,
        updateData
      );
      console.log('✅ Assignment updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error updating assignment:', error.response?.data || error.message);
      throw error;
    }
  },

  // Update assignment by project and employee IDs
  updateAssignmentByIds: async (projectId, employeeId, updateData) => {
    console.log('🔵 Updating assignment for project/employee:', projectId, employeeId);
    try {
      const response = await axios.put(
        `${API_URL}/assignments/project/${projectId}/employee/${employeeId}`,
        updateData
      );
      console.log('✅ Assignment updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error updating assignment:', error.response?.data || error.message);
      throw error;
    }
  },

  // Delete an assignment by assignment ID
  deleteAssignment: async (assignmentId) => {
    console.log('🔵 Deleting assignment:', assignmentId);
    try {
      const response = await axios.delete(
        `${API_URL}/assignments/${assignmentId}`
      );
      console.log('✅ Assignment deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error deleting assignment:', error.response?.data || error.message);
      throw error;
    }
  },

  // Delete assignment by project and employee IDs
  deleteAssignmentByIds: async (projectId, employeeId) => {
    console.log('🔵 Deleting assignment for project/employee:', projectId, employeeId);
    try {
      const response = await axios.delete(
        `${API_URL}/assignments/project/${projectId}/employee/${employeeId}`
      );
      console.log('✅ Assignment deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error deleting assignment:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get assignment statistics
  getAssignmentStats: async () => {
    console.log('🔵 Fetching assignment statistics...');
    try {
      const response = await axios.get(`${API_URL}/assignments/stats`);
      console.log('✅ Assignment stats:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching assignment stats:', error);
      throw error;
    }
  },

  // Get a single assignment by ID
  getAssignment: async (assignmentId) => {
    console.log('🔵 Fetching assignment:', assignmentId);
    try {
      const response = await axios.get(
        `${API_URL}/assignments/${assignmentId}`
      );
      console.log('✅ Assignment fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching assignment:', error);
      throw error;
    }
  },

  // Bulk create assignments
  bulkCreateAssignments: async (assignments) => {
    console.log('🔵 Bulk creating assignments:', assignments.length);
    try {
      const response = await axios.post(
        `${API_URL}/assignments/bulk`,
        { assignments }
      );
      console.log('✅ Assignments created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error bulk creating assignments:', error);
      throw error;
    }
  },

  // Get overallocated employees
  getOverallocatedEmployees: async (threshold = 100) => {
    console.log('🔵 Fetching overallocated employees...');
    try {
      const response = await axios.get(
        `${API_URL}/assignments/overallocated?threshold=${threshold}`
      );
      console.log('✅ Overallocated employees:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching overallocated employees:', error);
      throw error;
    }
  },

  // Get available employees for a date range
  getAvailableEmployees: async (startDate, endDate, maxAllocation = 100) => {
    console.log('🔵 Fetching available employees for date range...');
    try {
      const response = await axios.get(
        `${API_URL}/assignments/available-employees`,
        {
          params: {
            start_date: startDate,
            end_date: endDate,
            max_allocation: maxAllocation
          }
        }
      );
      console.log('✅ Available employees:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching available employees:', error);
      throw error;
    }
  }
};

export default assignmentService;
