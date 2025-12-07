import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { employeeService } from '../../services/employeeService';
import './Employees.css';

const EMPLOYEE_STATUSES = ['Active', 'Inactive', 'On Leave'];

const EmployeeForm = ({ employee, departments, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    EmployeeID: '',
    Name: '',
    Designation: '',
    DepartmentID: '',
    L2ManagerID: '',
    Email: '',
    Status: 'Active',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (employee) {
      setFormData({
        EmployeeID: employee.EmployeeID,
        Name: employee.Name,
        Designation: employee.Designation,
        DepartmentID: employee.DepartmentID || '',
        L2ManagerID: employee.L2ManagerID || '',
        Email: employee.Email || '',
        Status: employee.Status,
      });
    }
  }, [employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleKeyDown = (e) => {
    // Prevent form submission on Enter key except in textarea
    if (e.key === 'Enter' && e.target.type !== 'textarea') {
      e.preventDefault();
    }
  };

  const handleOverlayClick = (e) => {
    // Only close if clicking the overlay background
    if (e.target.classList.contains('modal-overlay')) {
      onClose();
    }
  };

  const validateForm = () => {
    if (!employee && !formData.EmployeeID) {
      setError('Employee ID is required');
      return false;
    }
    
    if (!formData.Name.trim()) {
      setError('Name is required');
      return false;
    }
    
    if (!formData.Designation.trim()) {
      setError('Designation is required');
      return false;
    }
    
    if (formData.Email && !formData.Email.includes('@')) {
      setError('Please enter a valid email');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Stop event bubbling
    
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const submitData = {
        Name: formData.Name,
        Designation: formData.Designation,
        DepartmentID: formData.DepartmentID || null,
        L2ManagerID: formData.L2ManagerID ? parseInt(formData.L2ManagerID) : null,
        Email: formData.Email || null,
        Status: formData.Status,
      };

      if (employee) {
        await employeeService.updateEmployee(employee.EmployeeID, submitData);
        setSuccess('Employee updated successfully!');
      } else {
        submitData.EmployeeID = parseInt(formData.EmployeeID);
        await employeeService.createEmployee(submitData);
        setSuccess('Employee created successfully!');
      }

      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content employee-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{employee ? 'Edit Employee' : 'Add New Employee'}</h2>
          <button 
            type="button" 
            className="close-button" 
            onClick={onClose}
            disabled={loading}
          >
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="employee-form">
          {error && (
            <div className="alert alert-error">
              <FiAlertCircle />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <FiCheck />
              <span>{success}</span>
            </div>
          )}

          {!employee && (
            <div className="form-group">
              <label htmlFor="employeeId">
                Employee ID <span className="required">*</span>
              </label>
              <input
                type="number"
                id="employeeId"
                name="EmployeeID"
                value={formData.EmployeeID}
                onChange={handleChange}
                placeholder="Enter HR-assigned Employee ID"
                required
                min="1"
                disabled={loading}
                autoComplete="off"
              />
              <small className="field-hint">Enter the unique employee ID assigned by HR</small>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">
              Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="Name"
              value={formData.Name}
              onChange={handleChange}
              placeholder="Enter employee name"
              required
              disabled={loading}
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="designation">
              Designation <span className="required">*</span>
            </label>
            <input
              type="text"
              id="designation"
              name="Designation"
              value={formData.Designation}
              onChange={handleChange}
              placeholder="Enter designation"
              required
              disabled={loading}
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="departmentId">Department</label>
            {departments && departments.length > 0 ? (
              <select
                id="departmentId"
                name="DepartmentID"
                value={formData.DepartmentID}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.DepartmentID} value={dept.DepartmentID}>
                    {dept.DepartmentName} ({dept.DepartmentID})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                id="departmentId"
                name="DepartmentID"
                value={formData.DepartmentID}
                onChange={handleChange}
                placeholder="Enter Department ID"
                disabled={loading}
                autoComplete="off"
              />
            )}
          </div>

          <div className="form-group">
            <label htmlFor="managerId">L2 Manager ID</label>
            <input
              type="number"
              id="managerId"
              name="L2ManagerID"
              value={formData.L2ManagerID}
              onChange={handleChange}
              placeholder="Enter manager employee ID"
              min="1"
              disabled={loading}
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="Email"
              value={formData.Email}
              onChange={handleChange}
              placeholder="employee@company.com"
              disabled={loading}
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">
              Status <span className="required">*</span>
            </label>
            <select
              id="status"
              name="Status"
              value={formData.Status}
              onChange={handleChange}
              required
              disabled={loading}
            >
              {EMPLOYEE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {employee ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <FiCheck />
                  {employee ? 'Update Employee' : 'Create Employee'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
