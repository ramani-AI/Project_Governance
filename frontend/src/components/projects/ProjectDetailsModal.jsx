// frontend/src/components/projects/ProjectDetailsModal.jsx

import React, { useState, useEffect, useRef } from 'react';
import {
  FiX,
  FiEdit2,
  FiSave,
  FiCalendar,
  FiDollarSign,
  FiTarget,
  FiUsers,
  FiFileText,
  FiClock,
  FiTrendingUp,
  FiInfo,
  FiPlus,
  FiTrash2,
  FiCheck,
  FiBold,
  FiItalic,
  FiUnderline,
  FiList,
  FiLink,
  FiImage,
  FiPaperclip,
  FiAlignLeft,
  FiCode,
} from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { assignmentService } from '../../services/assignmentService';
import { employeeService } from '../../services/employeeService';
import './ProjectDetailsModal.css';

const ProjectDetailsModal = ({ project, onClose, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState({ ...project });
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showAddResource, setShowAddResource] = useState(false);
  const [editingResourceId, setEditingResourceId] = useState(null);
  const [editResourceValues, setEditResourceValues] = useState({});
  const [attachments, setAttachments] = useState([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const notesEditorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [newResource, setNewResource] = useState({
    EmployeeID: '',
    Role: '',
    AllocationPercent: 0,
    StartDate: '',
    EndDate: '',
  });

  useEffect(() => {
    fetchResources();
  }, [project.ProjectID]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const [assignmentsData, employeesData] = await Promise.all([
        assignmentService.getAssignmentsByProject(project.ProjectID),
        employeeService.getEmployees(0, 10000),
      ]);
      setAssignments(assignmentsData || []);
      setEmployees(employeesData.items || []);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateForInput = (date) => {
    if (!date) return '';
    return new Date(date).toISOString().split('T')[0];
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

  const getDaysRemaining = () => {
    if (!editedProject.EndDate) return null;
    const end = new Date(editedProject.EndDate);
    const today = new Date();
    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getProgress = () => {
    if (!editedProject.StartDate || !editedProject.EndDate) return 0;
    const start = new Date(editedProject.StartDate).getTime();
    const end = new Date(editedProject.EndDate).getTime();
    const now = Date.now();
    if (now < start) return 0;
    if (now > end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
  };

  const getPriorityClass = (priority) => {
    const lower = priority?.toLowerCase() || '';
    if (lower === 'critical') return 'priority-critical';
    if (lower === 'high') return 'priority-high';
    if (lower === 'medium') return 'priority-medium';
    return 'priority-low';
  };

  const handleSaveProject = async () => {
    try {
      setSaving(true);
      setError(null);
      await projectService.updateProject(project.ProjectID, editedProject);
      setIsEditing(false);
      if (onSave) onSave();
    } catch (err) {
      setError('Failed to save project: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddResource = async () => {
    if (!newResource.Role || newResource.Role.trim() === '') {
      setError('Please enter a role');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await assignmentService.createAssignment({
        ProjectID: project.ProjectID,
        ProjectName: project.ProjectName,
        EmployeeID: newResource.EmployeeID ? parseInt(newResource.EmployeeID) : null,
        Role: newResource.Role.trim(),
        AllocationPercent: parseFloat(newResource.AllocationPercent) || 0,
        StartDate: newResource.StartDate || null,
        EndDate: newResource.EndDate || null,
      });
      setNewResource({
        EmployeeID: '',
        Role: '',
        AllocationPercent: 0,
        StartDate: '',
        EndDate: '',
      });
      setShowAddResource(false);
      await fetchResources();
    } catch (err) {
      setError('Failed to add resource: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditResource = (assignment) => {
    setEditingResourceId(assignment.AssignmentID);
    setEditResourceValues({
      Role: assignment.Role || '',
      AllocationPercent: assignment.AllocationPercent || 0,
      StartDate: assignment.StartDate || '',
      EndDate: assignment.EndDate || '',
    });
  };

  const handleSaveResource = async (assignmentId) => {
    try {
      setSaving(true);
      setError(null);
      await assignmentService.updateAssignment(assignmentId, editResourceValues);
      await fetchResources();
      setEditingResourceId(null);
      setEditResourceValues({});
    } catch (err) {
      setError('Failed to update resource: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResource = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to remove this resource?')) {
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await assignmentService.deleteAssignment(assignmentId);
      await fetchResources();
    } catch (err) {
      setError('Failed to delete resource: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const getAvailableEmployees = () => {
    const assignedIds = assignments.map((a) => a.EmployeeID).filter(Boolean);
    return employees.filter((e) => !assignedIds.includes(e.EmployeeID));
  };

  const getTotalAllocation = () => {
    return assignments.reduce((sum, a) => sum + (parseFloat(a.AllocationPercent) || 0), 0);
  };

  const applyFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    notesEditorRef.current?.focus();
  };

  const insertList = (ordered = false) => {
    const command = ordered ? 'insertOrderedList' : 'insertUnorderedList';
    document.execCommand(command, false, null);
    notesEditorRef.current?.focus();
  };

  const insertLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      document.execCommand('createLink', false, url);
      notesEditorRef.current?.focus();
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingFile(true);
    try {
      // Simulate file upload (replace with actual upload logic)
      const newAttachments = files.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file), // Replace with actual URL from server
      }));
      
      setAttachments([...attachments, ...newAttachments]);
      
      // Insert reference in notes
      const fileLinks = newAttachments
        .map((att) => `<a href="${att.url}" target="_blank">${att.name}</a>`)
        .join(', ');
      
      document.execCommand('insertHTML', false, `<p>📎 Attachments: ${fileLinks}</p>`);
    } catch (error) {
      console.error('Error uploading file:', error);
      setError('Failed to upload file');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id) => {
    setAttachments(attachments.filter((att) => att.id !== id));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleNotesChange = () => {
    if (notesEditorRef.current) {
      setEditedProject({
        ...editedProject,
        Notes: notesEditorRef.current.innerHTML,
      });
    }
  };

  const daysRemaining = getDaysRemaining();
  const progress = getProgress();
  const totalAllocation = getTotalAllocation();
  const budget = parseFloat(editedProject.ProjectValue) || 0;
  const cost = parseFloat(editedProject.ProjectCost) || 0;
  const profitMargin = budget > 0 ? ((budget - cost) / budget) * 100 : 0;

  return (
    <div className="modal-overlay-details" onClick={onClose}>
      <div className="modal-content-details-full" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header-details">
          <div className="header-content-details">
            <div className="project-id-badge">{editedProject.ProjectID}</div>
            <div>
              {isEditing ? (
                <input
                  type="text"
                  className="project-title-input"
                  value={editedProject.ProjectName}
                  onChange={(e) =>
                    setEditedProject({ ...editedProject, ProjectName: e.target.value })
                  }
                />
              ) : (
                <h2 className="project-title-details">{editedProject.ProjectName}</h2>
              )}
              <div className="header-meta">
                {isEditing ? (
                  <select
                    className="priority-select"
                    value={editedProject.Priority}
                    onChange={(e) =>
                      setEditedProject({ ...editedProject, Priority: e.target.value })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                ) : (
                  <span className={`priority-badge-details ${getPriorityClass(editedProject.Priority)}`}>
                    {editedProject.Priority || 'Medium'}
                  </span>
                )}
                {isEditing ? (
                  <input
                    type="text"
                    className="status-input"
                    value={editedProject.ProjectStatus}
                    onChange={(e) =>
                      setEditedProject({ ...editedProject, ProjectStatus: e.target.value })
                    }
                  />
                ) : (
                  <span className="status-badge-details">{editedProject.ProjectStatus}</span>
                )}
              </div>
            </div>
          </div>
          <div className="header-actions-details">
            {isEditing ? (
              <>
                <button
                  className="btn-save-details"
                  onClick={handleSaveProject}
                  disabled={saving}
                >
                  <FiSave />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
                <button
                  className="btn-cancel-details"
                  onClick={() => {
                    setIsEditing(false);
                    setEditedProject({ ...project });
                  }}
                  disabled={saving}
                >
                  <FiX />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              <button className="btn-edit-details" onClick={() => setIsEditing(true)}>
                <FiEdit2 />
                <span>Edit</span>
              </button>
            )}
            <button className="btn-close-details" onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert-error-details">
            <FiInfo />
            <span>{error}</span>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Progress Bar */}
        <div className="progress-section-details">
          <div className="progress-header-details">
            <span>Project Progress</span>
            <span className="progress-percentage-details">{progress}%</span>
          </div>
          <div className="progress-bar-details">
            <div className="progress-fill-details" style={{ width: `${progress}%` }} />
          </div>
          {daysRemaining !== null && (
            <div className="progress-info-details">
              <span className={daysRemaining < 0 ? 'overdue' : 'remaining'}>
                {daysRemaining < 0
                  ? `${Math.abs(daysRemaining)} days overdue`
                  : `${daysRemaining} days remaining`}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="modal-body-details">
          {/* Timeline Section */}
          <div className="details-section">
            <div className="section-header-details">
              <FiCalendar />
              <h3>Timeline</h3>
            </div>
            <div className="info-grid-details">
              <div className="info-item-details">
                <span className="info-label">Start Date</span>
                {isEditing ? (
                  <input
                    type="date"
                    className="date-input-details"
                    value={formatDateForInput(editedProject.StartDate)}
                    onChange={(e) =>
                      setEditedProject({ ...editedProject, StartDate: e.target.value })
                    }
                  />
                ) : (
                  <span className="info-value">{formatDate(editedProject.StartDate)}</span>
                )}
              </div>
              <div className="info-item-details">
                <span className="info-label">End Date</span>
                {isEditing ? (
                  <input
                    type="date"
                    className="date-input-details"
                    value={formatDateForInput(editedProject.EndDate)}
                    onChange={(e) =>
                      setEditedProject({ ...editedProject, EndDate: e.target.value })
                    }
                  />
                ) : (
                  <span className="info-value">{formatDate(editedProject.EndDate)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Financial Section */}
          <div className="details-section">
            <div className="section-header-details">
              <FiDollarSign />
              <h3>Financial Overview</h3>
            </div>
            <div className="financial-cards">
              <div className="financial-card budget">
                <div className="financial-icon">
                  <FiTarget />
                </div>
                <div className="financial-content">
                  <span className="financial-label">Project Value</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="financial-input"
                      value={editedProject.ProjectValue || ''}
                      onChange={(e) =>
                        setEditedProject({
                          ...editedProject,
                          ProjectValue: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  ) : (
                    <span className="financial-amount">{formatCurrency(budget)}</span>
                  )}
                </div>
              </div>
              <div className="financial-card cost">
                <div className="financial-icon">
                  <FiTrendingUp />
                </div>
                <div className="financial-content">
                  <span className="financial-label">Estimated Cost</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="financial-input"
                      value={editedProject.ProjectCost || ''}
                      onChange={(e) =>
                        setEditedProject({
                          ...editedProject,
                          ProjectCost: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  ) : (
                    <span className="financial-amount">{formatCurrency(cost)}</span>
                  )}
                </div>
              </div>
              <div className="financial-card margin">
                <div className="financial-icon">
                  <FiInfo />
                </div>
                <div className="financial-content">
                  <span className="financial-label">Profit Margin</span>
                  <span className="financial-amount">{profitMargin.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Resources Section */}
          <div className="details-section">
            <div className="section-header-details">
              <FiUsers />
              <h3>Team Resources</h3>
              <button
                className="btn-add-resource-inline"
                onClick={() => setShowAddResource(!showAddResource)}
              >
                <FiPlus />
                <span>Add Resource</span>
              </button>
            </div>

            {/* Total Allocation */}
            <div className="resource-summary">
              <div className="summary-stat">
                <span className="stat-label">Team Size</span>
                <span className="stat-value">{assignments.length}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Total Allocation</span>
                <span className={`stat-value ${totalAllocation > 100 ? 'over-allocated' : ''}`}>
                  {totalAllocation.toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Add Resource Form */}
            {showAddResource && (
              <div className="add-resource-form">
                <div className="form-row">
                  <div className="form-group-inline">
                    <label>Employee <span className="optional-text">(Optional)</span></label>
                    <select
                      value={newResource.EmployeeID}
                      onChange={(e) =>
                        setNewResource({ ...newResource, EmployeeID: e.target.value })
                      }
                    >
                      <option value="">Unassigned / TBD</option>
                      {getAvailableEmployees().map((emp) => (
                        <option key={emp.EmployeeID} value={emp.EmployeeID}>
                          {emp.Name} - {emp.Designation}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group-inline">
                    <label>Role <span className="required-text">*</span></label>
                    <input
                      type="text"
                      value={newResource.Role}
                      onChange={(e) =>
                        setNewResource({ ...newResource, Role: e.target.value })
                      }
                      placeholder="e.g., Project Manager"
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>Allocation %</label>
                    <input
                      type="number"
                      value={newResource.AllocationPercent}
                      onChange={(e) =>
                        setNewResource({
                          ...newResource,
                          AllocationPercent: parseFloat(e.target.value) || 0,
                        })
                      }
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group-inline">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={newResource.StartDate}
                      onChange={(e) =>
                        setNewResource({ ...newResource, StartDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={newResource.EndDate}
                      onChange={(e) =>
                        setNewResource({ ...newResource, EndDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group-inline form-actions-inline">
                    <button
                      className="btn-submit-resource-inline"
                      onClick={handleAddResource}
                      disabled={saving}
                    >
                      <FiCheck />
                      <span>Add</span>
                    </button>
                    <button
                      className="btn-cancel-resource-inline"
                      onClick={() => setShowAddResource(false)}
                    >
                      <FiX />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Resources List */}
            {assignments.length > 0 ? (
              <div className="resources-list">
                {assignments.map((assignment) => (
                  <div key={assignment.AssignmentID} className="resource-item-editable">
                    <div className="resource-avatar-details">
                      {(assignment.EmployeeName || 'U')[0].toUpperCase()}
                    </div>
                    <div className="resource-info-editable">
                      <span className="resource-name">
                        {assignment.EmployeeName || 'Unassigned'}
                      </span>
                      {editingResourceId === assignment.AssignmentID ? (
                        <input
                          type="text"
                          className="resource-role-input"
                          value={editResourceValues.Role}
                          onChange={(e) =>
                            setEditResourceValues({ ...editResourceValues, Role: e.target.value })
                          }
                        />
                      ) : (
                        <span className="resource-role">{assignment.Role}</span>
                      )}
                    </div>
                    {editingResourceId === assignment.AssignmentID ? (
                      <input
                        type="number"
                        className="resource-allocation-input"
                        value={editResourceValues.AllocationPercent}
                        onChange={(e) =>
                          setEditResourceValues({
                            ...editResourceValues,
                            AllocationPercent: parseFloat(e.target.value) || 0,
                          })
                        }
                        min="0"
                        max="100"
                        step="0.1"
                      />
                    ) : (
                      <span className="resource-allocation">{assignment.AllocationPercent}%</span>
                    )}
                    <div className="resource-actions">
                      {editingResourceId === assignment.AssignmentID ? (
                        <>
                          <button
                            className="btn-resource-save"
                            onClick={() => handleSaveResource(assignment.AssignmentID)}
                            disabled={saving}
                          >
                            <FiCheck />
                          </button>
                          <button
                            className="btn-resource-cancel"
                            onClick={() => setEditingResourceId(null)}
                          >
                            <FiX />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn-resource-edit"
                            onClick={() => handleEditResource(assignment)}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            className="btn-resource-delete"
                            onClick={() => handleDeleteResource(assignment.AssignmentID)}
                          >
                            <FiTrash2 />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-resources">
                <FiUsers />
                <p>No team members assigned yet</p>
                <span>Click "Add Resource" to assign team members</span>
              </div>
            )}
          </div>

          {/* Enhanced Notes Section with Rich Text Editor */}
          <div className="details-section">
            <div className="section-header-details">
              <FiFileText />
              <h3>Project Notes</h3>
            </div>

            {isEditing ? (
              <div className="rich-text-editor-container">
                {/* Toolbar */}
                <div className="editor-toolbar">
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => applyFormat('bold')}
                      title="Bold (Ctrl+B)"
                    >
                      <FiBold />
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => applyFormat('italic')}
                      title="Italic (Ctrl+I)"
                    >
                      <FiItalic />
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => applyFormat('underline')}
                      title="Underline (Ctrl+U)"
                    >
                      <FiUnderline />
                    </button>
                  </div>

                  <div className="toolbar-divider"></div>

                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => insertList(false)}
                      title="Bullet List"
                    >
                      <FiList />
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => insertList(true)}
                      title="Numbered List"
                    >
                      <FiAlignLeft />
                    </button>
                  </div>

                  <div className="toolbar-divider"></div>

                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={insertLink}
                      title="Insert Link"
                    >
                      <FiLink />
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => applyFormat('formatBlock', '<h3>')}
                      title="Heading"
                    >
                      <strong>H</strong>
                    </button>
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => applyFormat('formatBlock', '<blockquote>')}
                      title="Quote"
                    >
                      <FiCode />
                    </button>
                  </div>

                  <div className="toolbar-divider"></div>

                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="toolbar-btn"
                      onClick={() => fileInputRef.current?.click()}
                      title="Attach File"
                      disabled={uploadingFile}
                    >
                      <FiPaperclip />
                      {uploadingFile && <span className="spinner-small"></span>}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                  </div>

                  <div className="toolbar-divider"></div>

                  <div className="toolbar-group">
                    <select
                      className="toolbar-select"
                      onChange={(e) => {
                        applyFormat('foreColor', e.target.value);
                        e.target.value = '';
                      }}
                      defaultValue=""
                    >
                      <option value="">Text Color</option>
                      <option value="#000000">Black</option>
                      <option value="#dc2626">Red</option>
                      <option value="#2563eb">Blue</option>
                      <option value="#059669">Green</option>
                      <option value="#d97706">Orange</option>
                      <option value="#7c3aed">Purple</option>
                    </select>
                    <select
                      className="toolbar-select"
                      onChange={(e) => {
                        applyFormat('hiliteColor', e.target.value);
                        e.target.value = '';
                      }}
                      defaultValue=""
                    >
                      <option value="">Highlight</option>
                      <option value="#fef08a">Yellow</option>
                      <option value="#fecaca">Red</option>
                      <option value="#bfdbfe">Blue</option>
                      <option value="#bbf7d0">Green</option>
                    </select>
                  </div>
                </div>

                {/* Editable Content Area */}
                <div
                  ref={notesEditorRef}
                  className="notes-editor-content"
                  contentEditable
                  onInput={handleNotesChange}
                  dangerouslySetInnerHTML={{ __html: editedProject.Notes || '' }}
                  data-placeholder="Start typing your notes here... Use the toolbar above to format text, add lists, links, and attachments."
                />

                {/* Attachments List */}
                {attachments.length > 0 && (
                  <div className="attachments-section">
                    <h4 className="attachments-title">
                      <FiPaperclip />
                      Attachments ({attachments.length})
                    </h4>
                    <div className="attachments-list">
                      {attachments.map((attachment) => (
                        <div key={attachment.id} className="attachment-item">
                          <div className="attachment-icon">
                            {attachment.type.startsWith('image/') ? (
                              <FiImage />
                            ) : (
                              <FiPaperclip />
                            )}
                          </div>
                          <div className="attachment-info">
                            <span className="attachment-name">{attachment.name}</span>
                            <span className="attachment-size">{formatFileSize(attachment.size)}</span>
                          </div>
                          <button
                            type="button"
                            className="attachment-remove"
                            onClick={() => removeAttachment(attachment.id)}
                            title="Remove"
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="notes-preview-container">
                <div
                  className="notes-content-preview"
                  dangerouslySetInnerHTML={{ __html: editedProject.Notes || '<p class="empty-notes">No notes available</p>' }}
                />
                {attachments.length > 0 && (
                  <div className="attachments-section">
                    <h4 className="attachments-title">
                      <FiPaperclip />
                      Attachments ({attachments.length})
                    </h4>
                    <div className="attachments-list">
                      {attachments.map((attachment) => (
                        <a
                          key={attachment.id}
                          href={attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="attachment-item-preview"
                        >
                          <div className="attachment-icon">
                            {attachment.type.startsWith('image/') ? (
                              <FiImage />
                            ) : (
                              <FiPaperclip />
                            )}
                          </div>
                          <div className="attachment-info">
                            <span className="attachment-name">{attachment.name}</span>
                            <span className="attachment-size">{formatFileSize(attachment.size)}</span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

};

export default ProjectDetailsModal;
