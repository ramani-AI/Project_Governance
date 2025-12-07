import React, { useState } from 'react';
import { FiPlus, FiRefreshCw } from 'react-icons/fi';
import KanbanBoard from './KanbanBoard';
import ProjectForm from './ProjectForm';
import './Projects.css';

const Projects = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleEditProject = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleProjectCreated = () => {
    setShowForm(false);
    setEditingProject(null);
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h1 className="page-title">Project Management</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={handleRefresh}>
            <FiRefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-new-project" onClick={() => setShowForm(true)}>
            <FiPlus size={16} />
            New Project
          </button>
        </div>
      </div>

      <KanbanBoard
        refreshTrigger={refreshTrigger}
        onEditProject={handleEditProject}
      />

      {showForm && (
        <div className="modal-overlay" onClick={handleCloseForm}>
          <ProjectForm
            project={editingProject}
            onClose={handleCloseForm}
            onSuccess={handleProjectCreated}
          />
        </div>
      )}
    </div>
  );
};

export default Projects;
