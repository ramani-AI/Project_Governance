import React, { useEffect, useState } from 'react';
import { FiPlus, FiRefreshCw, FiFolder } from 'react-icons/fi';
import { departmentService } from '../../services/departmentService';
import DepartmentForm from './DepartmentForm';
import DepartmentCard from './DepartmentCard';
import { usePagination } from '../../hooks/usePagination';
import './Departments.css';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const pagination = usePagination(50);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchDepartments();
  }, [pagination.currentPage, pagination.pageSize, refreshKey]);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await departmentService.getDepartments(
        pagination.skip,
        pagination.pageSize
      );
      setDepartments(data.items || []);
      pagination.setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDept = () => {
    setEditingDept(null);
    setFormOpen(true);
  };

  const handleEditDept = (dept) => {
    setEditingDept(dept);
    setFormOpen(true);
  };

  const handleDeleteDept = async (deptId) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentService.deleteDepartment(deptId);
        setRefreshKey((prev) => prev + 1);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingDept(null);
  };

  const handleFormSuccess = () => {
    setRefreshKey((prev) => prev + 1);
    setFormOpen(false);
    setEditingDept(null);
  };

  if (loading && departments.length === 0) {
    return (
      <div className="departments-container">
        <div className="departments-loading">
          <div className="spinner"></div>
          <p>Loading departments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="departments-container">
      <div className="departments-header">
        <div className="header-content">
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">Organize teams and organizational structure</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={fetchDepartments}>
            <FiRefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={handleAddDept}>
            <FiPlus size={16} />
            New Department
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

      <div className="departments-grid">
        {departments.length > 0 ? (
          departments.map((dept) => (
            <DepartmentCard
              key={dept.DepartmentID}
              department={dept}
              onEdit={handleEditDept}
              onDelete={handleDeleteDept}
            />
          ))
        ) : (
          <div className="empty-state">
            <FiFolder size={48} />
            <h3>No departments found</h3>
            <p>Create your first department to get started</p>
            <button className="btn btn-primary" onClick={handleAddDept}>
              <FiPlus size={16} />
              Create Department
            </button>
          </div>
        )}
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={handleFormClose}>
          <DepartmentForm
            department={editingDept}
            onClose={handleFormClose}
            onSuccess={handleFormSuccess}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Departments;
