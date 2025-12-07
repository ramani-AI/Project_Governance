// frontend/src/components/projects/KanbanBoard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import ProjectCard from './ProjectCard';
import AddStatusModal from './AddStatusModal';
import './KanbanBoard.css';

const KanbanBoard = ({ onEditProject, onAddProject, refreshTrigger }) => {
  const [projects, setProjects] = useState({});
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddStatus, setShowAddStatus] = useState(false);
  const [draggedProject, setDraggedProject] = useState(null);
  const [totalProjects, setTotalProjects] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      console.log('🔵 Fetching projects and statuses...');
      setLoading(true);
      
      // ✅ CHANGED: Use limit=300 instead of 500 (backend max is 300)
      const [projectsData, statusesData] = await Promise.all([
        projectService.getProjectsWithAssignments(0, 300),
        projectService.getStatuses(),
      ]);

      console.log('✅ Fetched statuses:', statusesData);
      console.log('✅ Fetched projects:', projectsData.items.length);

      const grouped = {};
      statusesData.forEach((status) => {
        grouped[status] = [];
      });

      projectsData.items.forEach((project) => {
        if (!grouped[project.ProjectStatus]) {
          grouped[project.ProjectStatus] = [];
        }
        grouped[project.ProjectStatus].push(project);
      });

      setProjects(grouped);
      setStatuses(statusesData);
      setTotalProjects(projectsData.total);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('❌ Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTrigger]);

  const handleAddStatus = async (newStatusName) => {
    if (!newStatusName || !newStatusName.trim()) return;

    const trimmedStatus = newStatusName.trim();
    if (statuses.includes(trimmedStatus)) {
      setError(`Status "${trimmedStatus}" already exists`);
      setShowAddStatus(false);
      return;
    }

    const updatedStatuses = [...statuses, trimmedStatus];
    setStatuses(updatedStatuses);
    setProjects({ ...projects, [trimmedStatus]: [] });
    setShowAddStatus(false);
  };

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      await projectService.updateProjectStatus(projectId, newStatus);
      await fetchData();
    } catch (err) {
      setError(`Failed to update status: ${err.message}`);
    }
  };

  const handleDragStart = (e, project, fromStatus) => {
    setDraggedProject({ project, fromStatus });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, toStatus) => {
    e.preventDefault();
    if (!draggedProject || draggedProject.fromStatus === toStatus) {
      setDraggedProject(null);
      return;
    }

    try {
      await projectService.updateProjectStatus(draggedProject.project.ProjectID, toStatus);
      await fetchData();
      setDraggedProject(null);
    } catch (err) {
      setError(`Failed to update status: ${err.message}`);
      setDraggedProject(null);
    }
  };

  const handleDeleteProject = async (projectId, status) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectService.deleteProject(projectId);
        await fetchData();
      } catch (err) {
        setError(`Failed to delete project: ${err.message}`);
      }
    }
  };

  if (loading && statuses.length === 0) {
    return (
      <div className="kanban-loading">
        <div className="loading-spinner-large"></div>
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="kanban-board-modern">
      {/* Header */}
      <div className="kanban-header-modern">
        <div className="kanban-title-section">
          <h2 className="kanban-main-title">Project Management Board</h2>
          <p className="kanban-subtitle">
            {totalProjects} {totalProjects === 1 ? 'Project' : 'Projects'} • {statuses.length} Stages
          </p>
        </div>
        <div className="kanban-actions">
          <button className="btn-refresh-kanban" onClick={fetchData} title="Refresh">
            <FiRefreshCw />
            <span>Refresh</span>
          </button>
          <button className="btn-add-status" onClick={() => setShowAddStatus(true)}>
            <FiPlus />
            <span>Add Stage</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="kanban-error-banner">
          <FiAlertCircle />
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* Kanban Columns */}
      <div className="kanban-columns-container">
        {statuses.map((status) => (
          <div
            key={status}
            className="kanban-column-modern"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, status)}
          >
            {/* Column Header */}
            <div className="kanban-column-header">
              <div className="column-header-title">
                <h3>{status}</h3>
                <span className="column-count-badge">
                  {projects[status]?.length || 0}
                </span>
              </div>
              <div className="column-header-line"></div>
            </div>

            {/* Column Body */}
            <div className="kanban-column-body">
              {loading ? (
                <div className="column-loading">
                  <div className="loading-spinner-small"></div>
                </div>
              ) : projects[status]?.length > 0 ? (
                projects[status].map((project) => (
                  <div
                    key={project.ProjectID}
                    draggable
                    onDragStart={(e) => handleDragStart(e, project, status)}
                  >
                    <ProjectCard
                      project={project}
                      onEdit={onEditProject}
                      onDelete={handleDeleteProject}
                      onRefresh={fetchData}
                      onStatusChange={handleStatusChange}
                      statuses={statuses}
                    />
                  </div>
                ))
              ) : (
                <div className="empty-column-placeholder">
                  <p>No projects in this stage</p>
                  <span>Drag projects here or create a new one</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Status Modal */}
      {showAddStatus && (
        <AddStatusModal
          onClose={() => setShowAddStatus(false)}
          onAdd={handleAddStatus}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
