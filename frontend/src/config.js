export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Project Governance'
export const TOKEN_KEY = 'prjgov_token'
export const USER_KEY = 'prjgov_user'

// Kanban Status Options
export const KANBAN_STATUSES = ['OPEN', 'IN PROGRESS', 'ON HOLD', 'COMPLETE']

// Priority Options
export const PRIORITY_OPTIONS = ['Critical', 'High', 'Medium', 'Low']

// Employee Status Options
export const EMPLOYEE_STATUSES = ['Active', 'Inactive', 'On Leave', 'Terminated']

// Pagination
export const DEFAULT_PAGE_SIZE = 50
export const MAX_PAGE_SIZE = 100

// Colors for Status Badges
export const STATUS_COLORS = {
  OPEN: '#d4af37',           // Gold
  'IN PROGRESS': '#2c3e50',  // Dark Grey
  'ON HOLD': '#95a5a6',      // Light Grey
  COMPLETE: '#27ae60',       // Green
  Active: '#27ae60',
  Inactive: '#e74c3c',
  'On Leave': '#f39c12',
  Terminated: '#34495e'
}

// API Endpoints
export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    CHANGE_PASSWORD: '/auth/change-password',
    FORGOT_PASSWORD: '/auth/forgot-password',
    ACTIVATE: '/auth/activate'
  },
  PROJECTS: {
    LIST: '/projects',
    CREATE: '/projects',
    GET: (id) => `/projects/${id}`,
    UPDATE: (id) => `/projects/${id}`,
    DELETE: (id) => `/projects/${id}`,
    BY_STATUS: (status) => `/projects/status/${status}`
  },
  EMPLOYEES: {
    LIST: '/employees',
    CREATE: '/employees',
    GET: (id) => `/employees/${id}`,
    UPDATE: (id) => `/employees/${id}`,
    DELETE: (id) => `/employees/${id}`,
    BY_DEPARTMENT: (dept) => `/employees/department/${dept}`
  },
  DEPARTMENTS: {
    LIST: '/departments',
    CREATE: '/departments',
    GET: (id) => `/departments/${id}`,
    UPDATE: (id) => `/departments/${id}`,
    DELETE: (id) => `/departments/${id}`
  }
}
