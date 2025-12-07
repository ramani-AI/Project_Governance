import React, { useEffect, useState } from 'react';
import { FiPlus, FiRefreshCw, FiUsers, FiFilter } from 'react-icons/fi';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import EmployeeForm from './EmployeeForm';
import EmployeeCard from './EmployeeCard';
import { usePagination } from '../../hooks/usePagination';
import './Employees.css';

const EMPLOYEE_STATUSES = ['Active', 'Inactive', 'On Leave'];

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const pagination = usePagination(50);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, [pagination.currentPage, pagination.pageSize, filterDept, filterStatus, refreshKey]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await employeeService.getEmployees(
        pagination.skip,
        pagination.pageSize
      );
      let filtered = data.items || [];

      if (filterDept) {
        filtered = filtered.filter((e) => e.DepartmentID === filterDept);
      }

      if (filterStatus) {
        filtered = filtered.filter((e) => e.Status === filterStatus);
      }

      setEmployees(filtered);
      pagination.setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await departmentService.getDepartments(0, 100);
      setDepartments(data.items || []);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setFormOpen(true);
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setFormOpen(true);
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.deleteEmployee(employeeId);
        setRefreshKey((prev) => prev + 1);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingEmployee(null);
  };

  const handleFormSuccess = () => {
    setRefreshKey((prev) => prev + 1);
    setFormOpen(false);
    setEditingEmployee(null);
  };

  if (loading && employees.length === 0) {
    return (
      <div className="employees-container">
        <div className="employees-loading">
          <div className="spinner"></div>
          <p>Loading employees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="employees-container">
      <div className="employees-header">
        <div className="header-content">
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage your team members and resources</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={fetchEmployees}>
            <FiRefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={handleAddEmployee}>
            <FiPlus size={16} />
            New Employee
          </button>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
          <button className="btn-close-alert" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-group">
          <FiFilter size={16} />
          <span className="filter-label">Filters:</span>
        </div>

        <div className="filter-group">
          <label htmlFor="filterDept">Department:</label>
          <select
            id="filterDept"
            className="filter-select"
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.DepartmentID} value={dept.DepartmentID}>
                {dept.DepartmentName}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filterStatus">Status:</label>
          <select
            id="filterStatus"
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {EMPLOYEE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {(filterDept || filterStatus) && (
          <button
            className="btn-clear-filters"
            onClick={() => {
              setFilterDept('');
              setFilterStatus('');
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="employees-grid">
        {employees.length > 0 ? (
          employees.map((employee) => (
            <EmployeeCard
              key={employee.EmployeeID}
              employee={employee}
              onEdit={handleEditEmployee}
              onDelete={handleDeleteEmployee}
            />
          ))
        ) : (
          <div className="empty-state">
            <FiUsers size={48} />
            <h3>No employees found</h3>
            <p>Add your first employee to get started</p>
            <button className="btn btn-primary" onClick={handleAddEmployee}>
              <FiPlus size={16} />
              Add Employee
            </button>
          </div>
        )}
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={handleFormClose}>
          <EmployeeForm
            employee={editingEmployee}
            departments={departments}
            onClose={handleFormClose}
            onSuccess={handleFormSuccess}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Employees;
