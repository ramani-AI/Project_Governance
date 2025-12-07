// frontend/src/components/projects/ProjectForm.jsx

import { useState, useEffect } from 'react';
import { 
  FiX, 
  FiSave, 
  FiCalendar, 
  FiDollarSign, 
  FiFlag, 
  FiLayers,
  FiFileText,
  FiAlertCircle,
  FiCheckCircle,
  FiHash
} from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { PRIORITY_OPTIONS } from '../../config';
import './ProjectForm.css';

export const ProjectForm = ({ project, initialStatus, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    ProjectID: '',
    ProjectName: '',
    ProjectStatus: initialStatus || 'Backlog',
    Priority: 'Medium',
    StartDate: '',
    EndDate: '',
    ProjectValue: '',
    ProjectCost: '',
    Notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [loadingStatuses, setLoadingStatuses] = useState(true);

  useEffect(() => {
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    try {
      setLoadingStatuses(true);
      const statusesData = await projectService.getStatuses();
      setStatuses(statusesData);
      
      if (!formData.ProjectStatus && statusesData.length > 0) {
        setFormData(prev => ({ 
          ...prev, 
          ProjectStatus: initialStatus || statusesData[0] 
        }));
      }
    } catch (err) {
      console.error('Error fetching statuses:', err);
      setStatuses(['Backlog', 'In Progress', 'In Review', 'Completed']);
    } finally {
      setLoadingStatuses(false);
    }
  };

  useEffect(() => {
    if (project) {
      setFormData({
        ProjectID: project.ProjectID,
        ProjectName: project.ProjectName,
        ProjectStatus: project.ProjectStatus,
        Priority: project.Priority,
        StartDate: project.StartDate || '',
        EndDate: project.EndDate || '',
        ProjectValue: project.ProjectValue || '',
        ProjectCost: project.ProjectCost || '',
        Notes: project.Notes || ''
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const validateForm = () => {
    if (!formData.ProjectID.trim()) {
      setError('Project ID is required');
      return false;
    }
    if (!formData.ProjectName.trim()) {
      setError('Project Name is required');
      return false;
    }
    if (!formData.StartDate) {
      setError('Start Date is required');
      return false;
    }
    if (formData.EndDate && formData.StartDate > formData.EndDate) {
      setError('End Date must be after Start Date');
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
        ProjectID: formData.ProjectID,
        ProjectName: formData.ProjectName,
        ProjectStatus: formData.ProjectStatus,
        Priority: formData.Priority,
        StartDate: formData.StartDate,
        EndDate: formData.EndDate || null,
        ProjectValue: formData.ProjectValue ? parseFloat(formData.ProjectValue) : null,
        ProjectCost: formData.ProjectCost ? parseFloat(formData.ProjectCost) : null,
        Notes: formData.Notes || null
      };

      if (project) {
        await projectService.updateProject(project.ProjectID, submitData);
        setSuccess('Project updated successfully!');
      } else {
        await projectService.createProject(submitData);
        setSuccess('Project created successfully!');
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
    <div className="modal-overlay-form" onClick={onClose}>
      <div className="modal-content-form" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="form-header">
          <div className="form-header-content">
            <div className="form-icon">
              <FiLayers />
            </div>
            <div>
              <h2 className="form-title">
                {project ? 'Edit Project' : 'Create New Project'}
              </h2>
              <p className="form-subtitle">
                {project 
                  ? 'Update project information and settings' 
                  : 'Fill in the details to create a new project'}
              </p>
            </div>
          </div>
          <button className="btn-close-form" onClick={onClose} type="button">
            <FiX />
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert alert-error">
            <FiAlertCircle />
            <span>{error}</span>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <FiCheckCircle />
            <span>{success}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="form-body">
          {/* Basic Information Section */}
          <div className="form-section">
            <div className="section-title">
              <FiFileText />
              <h3>Basic Information</h3>
            </div>
            
            <div className="form-grid">
              {/* Project ID */}
              <div className="form-group">
                <label className="form-label">
                  <FiHash />
                  Project ID <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="ProjectID"
                  value={formData.ProjectID}
                  onChange={handleChange}
                  disabled={!!project}
                  className="form-input"
                  placeholder="e.g., PRJ-2024-001"
                  required
                />
                {project && (
                  <span className="form-hint">Project ID cannot be changed</span>
                )}
              </div>

              {/* Project Name */}
              <div className="form-group full-width">
                <label className="form-label">
                  <FiFileText />
                  Project Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="ProjectName"
                  value={formData.ProjectName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter project name"
                  required
                />
              </div>

              {/* Status */}
              <div className="form-group">
                <label className="form-label">
                  <FiLayers />
                  Status
                </label>
                <select
                  name="ProjectStatus"
                  value={formData.ProjectStatus}
                  onChange={handleChange}
                  className="form-select"
                  disabled={loadingStatuses}
                >
                  {loadingStatuses ? (
                    <option>Loading...</option>
                  ) : (
                    statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Priority */}
              <div className="form-group">
                <label className="form-label">
                  <FiFlag />
                  Priority
                </label>
                <select
                  name="Priority"
                  value={formData.Priority}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="form-section">
            <div className="section-title">
              <FiCalendar />
              <h3>Timeline</h3>
            </div>
            
            <div className="form-grid">
              {/* Start Date */}
              <div className="form-group">
                <label className="form-label">
                  <FiCalendar />
                  Start Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="StartDate"
                  value={formData.StartDate}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>

              {/* End Date */}
              <div className="form-group">
                <label className="form-label">
                  <FiCalendar />
                  End Date
                </label>
                <input
                  type="date"
                  name="EndDate"
                  value={formData.EndDate}
                  onChange={handleChange}
                  className="form-input"
                  min={formData.StartDate}
                />
                <span className="form-hint">Optional - leave empty if not set</span>
              </div>
            </div>
          </div>

          {/* Financial Section */}
          <div className="form-section">
            <div className="section-title">
              <FiDollarSign />
              <h3>Financial Details</h3>
            </div>
            
            <div className="form-grid">
              {/* Project Value */}
              <div className="form-group">
                <label className="form-label">
                  <FiDollarSign />
                  Project Value
                </label>
                <div className="input-with-icon">
                  <span className="input-icon">$</span>
                  <input
                    type="number"
                    name="ProjectValue"
                    value={formData.ProjectValue}
                    onChange={handleChange}
                    className="form-input with-icon"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
                <span className="form-hint">Total project budget or value</span>
              </div>

              {/* Project Cost */}
              <div className="form-group">
                <label className="form-label">
                  <FiDollarSign />
                  Estimated Cost
                </label>
                <div className="input-with-icon">
                  <span className="input-icon">$</span>
                  <input
                    type="number"
                    name="ProjectCost"
                    value={formData.ProjectCost}
                    onChange={handleChange}
                    className="form-input with-icon"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
                <span className="form-hint">Expected total project cost</span>
              </div>
            </div>

            {/* Profit Margin Preview */}
            {formData.ProjectValue && formData.ProjectCost && (
              <div className="profit-margin-preview">
                <span className="margin-label">Profit Margin:</span>
                <span className="margin-value">
                  {(((parseFloat(formData.ProjectValue) - parseFloat(formData.ProjectCost)) / parseFloat(formData.ProjectValue)) * 100).toFixed(2)}%
                </span>
              </div>
            )}
          </div>

          {/* Notes Section */}
          <div className="form-section">
            <div className="section-title">
              <FiFileText />
              <h3>Additional Notes</h3>
            </div>
            
            <div className="form-group full-width">
              <label className="form-label">
                Project Notes
              </label>
              <textarea
                name="Notes"
                value={formData.Notes}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Add any additional notes, requirements, or important information..."
                rows={4}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-cancel"
              disabled={loading}
            >
              <FiX />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              <FiSave />
              <span>{loading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
