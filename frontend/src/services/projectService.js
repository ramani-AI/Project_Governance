// frontend/src/services/projectService.js

import { API_BASE_URL, ENDPOINTS } from '../config';
import { tokenManager } from '../utils/tokenManager';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${tokenManager.getToken()}`
});

export const projectService = {
  // ============================================
  // Get Operations
  // ============================================

  // Get all projects
  getProjects: async (skip = 0, limit = 50) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.LIST}?skip=${skip}&limit=${limit}`,
        { headers: getHeaders() }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch projects');
      }
      const data = await response.json();
      // Ensure Notes field exists
      return data.map((project) => ({
        ...project,
        Notes: project.Notes || '',
      }));
    } catch (error) {
      console.error('❌ Error fetching projects:', error);
      throw error;
    }
  },

  // Get projects WITH assignments (FIXED - removed duplicate /api/v1)
// frontend/src/services/projectService.js

// Update the getProjectsWithAssignments function:

  // Get projects WITH assignments (FIXED - use max 300)
  getProjectsWithAssignments: async (skip = 0, limit = 300) => {
    try {
      // ✅ Ensure limit doesn't exceed 300 (backend validation)
      const safeLimit = Math.min(limit, 300);
      const url = `${API_BASE_URL}/projects/with-assignments?skip=${skip}&limit=${safeLimit}`;
      console.log('🔵 Fetching projects with assignments from:', url);
      
      const response = await fetch(url, { headers: getHeaders() });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        throw new Error(`Failed to fetch projects with assignments: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Projects with assignments fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error in getProjectsWithAssignments:', error);
      throw error;
    }
  },


  // Get single project
  getProject: async (projectId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.GET(projectId)}`,
        { headers: getHeaders() }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch project');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching project:', error);
      throw error;
    }
  },

  // Get project assignments
  getProjectAssignments: async (projectId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/projects/${projectId}/assignments`,
        { headers: getHeaders() }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch project assignments');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching project assignments:', error);
      throw error;
    }
  },

  // Get all unique statuses (FIXED - removed duplicate /api/v1)
  getStatuses: async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/projects/statuses`,
        { headers: getHeaders() }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch statuses');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching statuses:', error);
      throw error;
    }
  },

  // Get projects by status
  getProjectsByStatus: async (status) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.BY_STATUS(status)}`,
        { headers: getHeaders() }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch projects by status');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching projects by status:', error);
      throw error;
    }
  },

  // ============================================
  // Create Operations
  // ============================================

  // Create project
  createProject: async (projectData) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.CREATE}`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(projectData)
        }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create project');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error creating project:', error);
      throw error;
    }
  },

  // Add a new status (FIXED - removed duplicate /api/v1)
  addStatus: async (statusName) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/projects/statuses`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ status: statusName })
        }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to add status');
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Error adding status:', error);
      throw error;
    }
  },

  // ============================================
  // Update Operations
  // ============================================

  // Update project (INCLUDING NOTES)
  updateProject: async (projectId, projectData) => {
    try {
      console.log('🔵 Updating project:', projectId, projectData);
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.UPDATE(projectId)}`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(projectData)
        }
      );
      
      if (!response.ok) {
        const error = await response.json();
        console.error('🔴 Update error:', error);
        throw new Error(error.detail || 'Failed to update project');
      }
      
      const result = await response.json();
      console.log('✅ Update successful:', result);
      return result;
    } catch (error) {
      console.error('❌ Error updating project:', error);
      throw error;
    }
  },

  // Update project status (for drag-and-drop) (FIXED - removed duplicate /api/v1)
  updateProjectStatus: async (projectId, status) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/projects/${projectId}/status`,
        {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({ ProjectStatus: status })
        }
      );
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update project status');
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error updating project status:', error);
      throw error;
    }
  },

  // ============================================
  // Delete Operations
  // ============================================

  // Delete project
  deleteProject: async (projectId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${ENDPOINTS.PROJECTS.DELETE(projectId)}`,
        {
          method: 'DELETE',
          headers: getHeaders()
        }
      );
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to delete project');
      }
      
      // Return true for successful deletion (204 status)
      return response.status === 204 || response.ok;
    } catch (error) {
      console.error('❌ Error deleting project:', error);
      throw error;
    }
  }
};

export default projectService;
