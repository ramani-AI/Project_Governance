import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { departmentService } from '../../services/departmentService';
import './Departments.css';

const DepartmentForm = ({ department, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    DepartmentID: '',
    DepartmentName: '',
    Description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (department) {
      setFormData({
        DepartmentID: department.DepartmentID,
        DepartmentName: department.DepartmentName,
        Description: department.Description || '',
      });
    }
  }, [department]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const validateForm = () => {
    if (!formData.DepartmentID.trim()) {
      setError('Department ID is required');
      return false;
    }
    if (!formData.DepartmentName.trim()) {
      setError('Department Name is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const submitData = {
        DepartmentID: formData.DepartmentID,
        DepartmentName: formData.DepartmentName,
        Description: formData.Description || null,
      };

      if (department) {
        await departmentService.updateDepartment(
          department.DepartmentID,
          submitData
        );
        setSuccess('Department updated successfully!');
      } else {
        await departmentService.createDepartment(submitData);
        setSuccess('Department created successfully!');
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
    <div className="form-modal" onClick={(e) => e.stopPropagation()}>
      <div className="form-header">
        <h2>{department ? 'Edit Department' : 'New Department'}</h2>
        <button className="btn-close" onClick={onClose}>
          <FiX size={24} />
        </button>
      </div>

      <form className="department-form" onSubmit={handleSubmit}>
        {error && (
          <div className="form-error">
            <FiAlertCircle size={16} />
            {error}
          </div>
        )}

        {success && (
          <div className="form-success">
            <FiCheck size={16} />
            {success}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="DepartmentID">
            Department ID <span className="required">*</span>
          </label>
          <input
            type="text"
            id="DepartmentID"
            name="DepartmentID"
            className="form-control"
            value={formData.DepartmentID}
            onChange={handleChange}
            placeholder="e.g., IT, HR, FIN"
            disabled={!!department}
            required
          />
          <span className="field-hint">
            {department ? 'ID cannot be changed' : 'Unique identifier for the department'}
          </span>
        </div>

        <div className="form-group">
          <label htmlFor="DepartmentName">
            Department Name <span className="required">*</span>
          </label>
          <input
            type="text"
            id="DepartmentName"
            name="DepartmentName"
            className="form-control"
            value={formData.DepartmentName}
            onChange={handleChange}
            placeholder="e.g., Information Technology"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="Description">Description</label>
          <textarea
            id="Description"
            name="Description"
            className="form-control"
            value={formData.Description}
            onChange={handleChange}
            placeholder="Enter department description (optional)"
            rows="4"
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FiCheck size={14} />
            {loading ? 'Saving...' : department ? 'Update Department' : 'Create Department'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DepartmentForm;
