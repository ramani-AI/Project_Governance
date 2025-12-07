// frontend/src/components/projects/ProjectCard.jsx

import React, { useState } from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiUsers,
  FiCalendar,
  FiDollarSign,
  FiFileText,
  FiClock,
  FiTarget,
  FiTrendingUp,
} from 'react-icons/fi';
import ResourceAllocationModal from './ResourceAllocationModal';
import ProjectDetailsModal from './ProjectDetailsModal';
import './ProjectCard.css';

const ProjectCard = ({ project, onEdit, onDelete, onRefresh, onStatusChange, statuses }) => {
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStageMenu, setShowStageMenu] = useState(false);

  const getPriorityClass = (priority) => {
    const lower = priority?.toLowerCase() || '';
    if (lower === 'critical') return 'priority-critical';
    if (lower === 'high') return 'priority-high';
    if (lower === 'medium') return 'priority-medium';
    return 'priority-low';
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProjectProgress = () => {
    if (!project.StartDate || !project.EndDate) return 0;
    const start = new Date(project.StartDate).getTime();
    const end = new Date(project.EndDate).getTime();
    const now = Date.now();
    if (now < start) return 0;
    if (now > end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
  };

  const getDaysRemaining = () => {
    if (!project.EndDate) return null;
    const end = new Date(project.EndDate);
    const today = new Date();
    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleStageChange = async (newStatus) => {
    setShowStageMenu(false);
    if (onStatusChange && newStatus !== project.ProjectStatus) {
      await onStatusChange(project.ProjectID, newStatus);
    }
  };

  const progress = getProjectProgress();
  const daysRemaining = getDaysRemaining();
  const resourceCount = project.assignments?.length || 0;
  const totalAllocation = project.assignments?.reduce(
    (sum, a) => sum + (parseFloat(a.AllocationPercent) || 0),
    0
  ) || 0;

  return (
    <>
      <div className="project-card-modern" draggable>
        {/* Card Header - Black with White Text */}
        <div className="project-card-header-black">
          <div className="project-card-title-row">
            <h3 className="project-card-title-white">{project.ProjectName}</h3>
            <span className={`priority-badge-modern ${getPriorityClass(project.Priority)}`}>
              {project.Priority || 'Medium'}
            </span>
          </div>
          <p className="project-card-id">ID: {project.ProjectID}</p>
        </div>

        {/* Stage Progress Bar */}
        <div className="project-stage-tracker">
          <div className="stage-progress-bar">
            <div 
              className="stage-progress-fill" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <button
            className="current-stage-button"
            onClick={() => setShowStageMenu(!showStageMenu)}
            title="Change project stage"
          >
            <FiTarget />
            <span>{project.ProjectStatus}</span>
          </button>
          
          {showStageMenu && (
            <div className="stage-dropdown-menu">
              <div className="stage-menu-header">Change Stage</div>
              {statuses.map((status) => (
                <button
                  key={status}
                  className={`stage-menu-item ${
                    status === project.ProjectStatus ? 'active' : ''
                  }`}
                  onClick={() => handleStageChange(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Card Body - Light Background */}
        <div className="project-card-body-light">
          {/* Project Metrics */}
          <div className="project-metrics-grid">
            <div className="metric-item">
              <FiCalendar className="metric-icon" />
              <div className="metric-content">
                <span className="metric-label">Timeline</span>
                <span className="metric-value">
                  {formatDate(project.StartDate)} - {formatDate(project.EndDate)}
                </span>
              </div>
            </div>

            {daysRemaining !== null && (
              <div className="metric-item">
                <FiClock className="metric-icon" />
                <div className="metric-content">
                  <span className="metric-label">Days Remaining</span>
                  <span className={`metric-value ${daysRemaining < 0 ? 'overdue' : ''}`}>
                    {daysRemaining < 0 ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days`}
                  </span>
                </div>
              </div>
            )}

            <div className="metric-item">
              <FiDollarSign className="metric-icon" />
              <div className="metric-content">
                <span className="metric-label">Budget</span>
                <span className="metric-value">
                  {formatCurrency(project.ProjectValue)}
                </span>
              </div>
            </div>

            <div className="metric-item">
              <FiTrendingUp className="metric-icon" />
              <div className="metric-content">
                <span className="metric-label">Cost</span>
                <span className="metric-value">
                  {formatCurrency(project.ProjectCost)}
                </span>
              </div>
            </div>

            <div className="metric-item">
              <FiUsers className="metric-icon" />
              <div className="metric-content">
                <span className="metric-label">Resources</span>
                <span className="metric-value">
                  {resourceCount} {resourceCount === 1 ? 'person' : 'people'} ({totalAllocation.toFixed(0)}%)
                </span>
              </div>
            </div>

            {project.Notes && (
              <div className="metric-item metric-notes">
                <FiFileText className="metric-icon" />
                <div className="metric-content">
                  <span className="metric-label">Notes</span>
                  <span className="metric-value metric-notes-preview">
                    {project.Notes.substring(0, 60)}
                    {project.Notes.length > 60 ? '...' : ''}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Progress Indicator */}
          <div className="progress-indicator">
            <div className="progress-label">
              <span>Project Progress</span>
              <span className="progress-percentage">{progress}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Resource Preview */}
          {resourceCount > 0 && (
            <div className="resource-preview-section">
              <div className="resource-preview-header">
                <FiUsers />
                <span>Team Members</span>
              </div>
              <div className="resource-avatar-list">
                {project.assignments.slice(0, 5).map((assignment, idx) => (
                  <div
                    key={idx}
                    className="resource-avatar"
                    title={`${assignment.EmployeeName || 'Employee'} - ${assignment.Role}`}
                  >
                    {(assignment.EmployeeName || 'E')[0].toUpperCase()}
                  </div>
                ))}
                {resourceCount > 5 && (
                  <div className="resource-avatar more-count">
                    +{resourceCount - 5}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Card Footer - Action Buttons */}
        <div className="project-card-footer-modern">
          <button
            className="card-action-btn btn-preview"
            onClick={() => setShowDetailsModal(true)}
            title="Preview Details"
          >
            <FiEye />
            <span>Preview</span>
          </button>
          <button
            className="card-action-btn btn-resources"
            onClick={() => setShowResourceModal(true)}
            title="Manage Resources"
          >
            <FiUsers />
            <span>Resources</span>
          </button>
          <button
            className="card-action-btn btn-edit"
            onClick={() => onEdit(project)}
            title="Edit Project"
          >
            <FiEdit2 />
            <span>Edit</span>
          </button>
          <button
            className="card-action-btn btn-delete"
            onClick={() => onDelete(project.ProjectID, project.ProjectStatus)}
            title="Delete Project"
          >
            <FiTrash2 />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      {showResourceModal && (
        <ResourceAllocationModal
          project={project}
          onClose={() => setShowResourceModal(false)}
          onSave={() => {
            setShowResourceModal(false);
            onRefresh?.();
          }}
        />
      )}

      {showDetailsModal && (
        <ProjectDetailsModal
          project={project}
          onClose={() => setShowDetailsModal(false)}
          onEdit={() => {
            setShowDetailsModal(false);
            onEdit(project);
          }}
        />
      )}
    </>
  );
};

export default ProjectCard;
