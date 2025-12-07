// frontend/src/components/projects/ResourceAllocationModal.jsx

import React, { useState, useEffect } from 'react';
import { FiX, FiPlus, FiTrash2, FiEdit2, FiCheck, FiAlertCircle, FiUser } from 'react-icons/fi';
import { assignmentService } from '../../services/assignmentService';
import { employeeService } from '../../services/employeeService';
import './ResourceAllocationModal.css';

const ResourceAllocationModal = ({ project, onClose, onSave }) => {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    EmployeeID: '',
    Role: '',
    AllocationPercent: 0,
    StartDate: '',
    EndDate: '',
  });

  useEffect(() => {
    fetchData();
  }, [project.ProjectID]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [assignmentsData, employeesData] = await Promise.all([
        assignmentService.getAssignmentsByProject(project.ProjectID),
        employeeService.getEmployees(0, 10000),
      ]);
      setAssignments(assignmentsData || []);
      setEmployees(employeesData.items || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAssignment = async () => {
    // ✅ Only validate Role - Employee is now optional
    if (!newAssignment.Role || newAssignment.Role.trim() === '') {
      setError('Please enter a role (e.g., "Project Manager", "Developer")');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const assignmentData = {
        ProjectID: project.ProjectID,
        ProjectName: project.ProjectName,
        EmployeeID: newAssignment.EmployeeID ? parseInt(newAssignment.EmployeeID) : null, // ✅ Allow null
        Role: newAssignment.Role.trim(),
        AllocationPercent: parseFloat(newAssignment.AllocationPercent) || 0,
        StartDate: newAssignment.StartDate || null,
        EndDate: newAssignment.EndDate || null,
      };

      console.log('Creating assignment with data:', assignmentData);
      await assignmentService.createAssignment(assignmentData);

      setNewAssignment({
        EmployeeID: '',
        Role: '',
        AllocationPercent: 0,
        StartDate: '',
        EndDate: '',
      });
      setShowAddForm(false);
      await fetchData();
    } catch (err) {
      console.error('Error adding assignment:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to add assignment');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (assignment) => {
    setEditingId(assignment.AssignmentID);
    setEditValues({
      Role: assignment.Role || '',
      AllocationPercent: assignment.AllocationPercent || 0,
      StartDate: assignment.StartDate || '',
      EndDate: assignment.EndDate || '',
    });
  };

  const handleSaveEdit = async (assignmentId) => {
    try {
      setSaving(true);
      setError(null);
      await assignmentService.updateAssignment(assignmentId, editValues);
      await fetchData();
      setEditingId(null);
      setEditValues({});
    } catch (err) {
      setError(err.message || 'Failed to update assignment');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to remove this resource allocation?')) {
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await assignmentService.deleteAssignment(assignmentId);
      await fetchData();
    } catch (err) {
      console.error('Error removing resource:', err);
      setError(err.message || 'Failed to remove assignment');
    } finally {
      setSaving(false);
    }
  };

  const getTotalAllocation = () => {
    return assignments.reduce((sum, a) => sum + (parseFloat(a.AllocationPercent) || 0), 0);
  };

  const getAvailableEmployees = () => {
    const assignedEmployeeIds = assignments.map((a) => a.EmployeeID).filter(Boolean);
    return employees.filter((e) => !assignedEmployeeIds.includes(e.EmployeeID));
  };

  const totalAllocation = getTotalAllocation();
  const isOverAllocated = totalAllocation > 100;

  if (loading) {
    return (
      <div className="modal-overlay-resources">
        <div className="modal-content-resources loading">
          <div className="loading-spinner-large"></div>
          <p>Loading resources...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay-resources" onClick={onClose}>
      <div className="modal-content-resources" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header-resources">
          <div>
            <h2>Resource Allocation</h2>
            <p className="modal-subtitle">{project.ProjectName}</p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert-error-resources">
            <FiAlertCircle />
            <span>{error}</span>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Total Allocation Warning */}
        {isOverAllocated && (
          <div className="alert-warning-resources">
            <FiAlertCircle />
            <span>
              Warning: Total allocation is {totalAllocation.toFixed(1)}% (exceeds 100%)
            </span>
          </div>
        )}

        {/* Body */}
        <div className="modal-body-resources">
          {/* Assignments Table */}
          <div className="assignments-table-container">
            <table className="assignments-table-modern">
              <thead>
                <tr>
                  <th>Employee / Role</th>
                  <th>Allocation</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      <FiUser />
                      <p>No resources assigned to this project</p>
                      <span>Click "Add Resource" to assign team members</span>
                    </td>
                  </tr>
                ) : (
                  assignments.map((assignment) => (
                    <tr key={assignment.AssignmentID}>
                      <td>
                        <div className="employee-cell">
                          <div className="employee-avatar">
                            {assignment.EmployeeName ? assignment.EmployeeName[0].toUpperCase() : 'U'}
                          </div>
                          <div className="employee-info">
                            <div className="employee-name">
                              {assignment.EmployeeName || 'Unassigned'}
                            </div>
                            {editingId === assignment.AssignmentID ? (
                              <input
                                type="text"
                                value={editValues.Role}
                                onChange={(e) =>
                                  setEditValues({ ...editValues, Role: e.target.value })
                                }
                                className="edit-input-inline"
                                placeholder="Role"
                              />
                            ) : (
                              <div className="employee-role">{assignment.Role}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        {editingId === assignment.AssignmentID ? (
                          <div className="allocation-input-group">
                            <input
                              type="number"
                              value={editValues.AllocationPercent}
                              onChange={(e) =>
                                setEditValues({
                                  ...editValues,
                                  AllocationPercent: parseFloat(e.target.value) || 0,
                                })
                              }
                              min="0"
                              max="100"
                              step="0.1"
                              className="edit-input-number"
                            />
                            <span>%</span>
                          </div>
                        ) : (
                          <span className="allocation-badge">
                            {assignment.AllocationPercent}%
                          </span>
                        )}
                      </td>
                      <td>
                        {editingId === assignment.AssignmentID ? (
                          <input
                            type="date"
                            value={editValues.StartDate}
                            onChange={(e) =>
                              setEditValues({ ...editValues, StartDate: e.target.value })
                            }
                            className="edit-input-date"
                          />
                        ) : (
                          assignment.StartDate || '-'
                        )}
                      </td>
                      <td>
                        {editingId === assignment.AssignmentID ? (
                          <input
                            type="date"
                            value={editValues.EndDate}
                            onChange={(e) =>
                              setEditValues({ ...editValues, EndDate: e.target.value })
                            }
                            className="edit-input-date"
                          />
                        ) : (
                          assignment.EndDate || '-'
                        )}
                      </td>
                      <td>
                        <div className="action-buttons-group">
                          {editingId === assignment.AssignmentID ? (
                            <>
                              <button
                                className="btn-action-save"
                                onClick={() => handleSaveEdit(assignment.AssignmentID)}
                                disabled={saving}
                              >
                                <FiCheck />
                              </button>
                              <button
                                className="btn-action-cancel"
                                onClick={() => {
                                  setEditingId(null);
                                  setEditValues({});
                                }}
                                disabled={saving}
                              >
                                <FiX />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="btn-action-edit"
                                onClick={() => handleStartEdit(assignment)}
                              >
                                <FiEdit2 />
                              </button>
                              <button
                                className="btn-action-delete"
                                onClick={() => handleRemove(assignment.AssignmentID)}
                              >
                                <FiTrash2 />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Add New Assignment Form */}
          {showAddForm && (
            <div className="add-assignment-form-modern">
              <div className="form-header-add">
                <h3>Add New Resource</h3>
                <button onClick={() => setShowAddForm(false)} className="btn-close-form">
                  <FiX />
                </button>
              </div>

              <div className="form-grid-modern">
                <div className="form-group-modern">
                  <label>
                    Employee <span className="optional-label">(Optional)</span>
                  </label>
                  <select
                    value={newAssignment.EmployeeID}
                    onChange={(e) =>
                      setNewAssignment({ ...newAssignment, EmployeeID: e.target.value })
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

                <div className="form-group-modern">
                  <label>
                    Role <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={newAssignment.Role}
                    onChange={(e) =>
                      setNewAssignment({ ...newAssignment, Role: e.target.value })
                    }
                    placeholder="e.g., Project Manager, Developer"
                    required
                  />
                </div>

                <div className="form-group-modern">
                  <label>Allocation %</label>
                  <input
                    type="number"
                    value={newAssignment.AllocationPercent}
                    onChange={(e) =>
                      setNewAssignment({
                        ...newAssignment,
                        AllocationPercent: parseFloat(e.target.value) || 0,
                      })
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>

                <div className="form-group-modern">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={newAssignment.StartDate}
                    onChange={(e) =>
                      setNewAssignment({ ...newAssignment, StartDate: e.target.value })
                    }
                  />
                </div>

                <div className="form-group-modern">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={newAssignment.EndDate}
                    onChange={(e) =>
                      setNewAssignment({ ...newAssignment, EndDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-actions-modern">
                <button
                  className="btn-submit-resource"
                  onClick={handleAddAssignment}
                  disabled={saving}
                >
                  {saving ? 'Adding...' : 'Add Resource'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer-resources">
          <div className="footer-info">
            <span className={`total-allocation ${isOverAllocated ? 'over' : ''}`}>
              Total Allocation: {totalAllocation.toFixed(1)}%
            </span>
          </div>
          <div className="footer-actions">
            {!showAddForm && (
              <button className="btn-add-resource" onClick={() => setShowAddForm(true)}>
                <FiPlus />
                <span>Add Resource</span>
              </button>
            )}
            <button className="btn-done" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceAllocationModal;
