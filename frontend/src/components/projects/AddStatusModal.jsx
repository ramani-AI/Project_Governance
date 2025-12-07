import React, { useState } from 'react';
import { FiX, FiPlus, FiAlertCircle } from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import './AddStatusModal.css';

const AddStatusModal = ({ onClose, onSuccess }) => {
  const [statusName, setStatusName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedStatus = statusName.trim();

    if (!trimmedStatus) {
      setError('Status name is required');
      return;
    }

    console.log('🔵 AddStatusModal: Attempting to add status:', trimmedStatus);

    setLoading(true);
    setError(null);

    try {
      const response = await projectService.addStatus(trimmedStatus);
      console.log('✅ AddStatusModal: Status added successfully:', response);
      
      // Call onSuccess with the new status name
      if (onSuccess) {
        console.log('🔵 AddStatusModal: Calling onSuccess with:', trimmedStatus);
        onSuccess(trimmedStatus);
      }
      
      // Close modal
      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error('❌ AddStatusModal: Error adding status:', err);
      setError(err.message || 'Failed to add status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="add-status-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Status</h2>
          <button onClick={onClose} className="close-btn" type="button">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="error-message">
                <FiAlertCircle />
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="statusName">Status Name</label>
              <input
                id="statusName"
                type="text"
                value={statusName}
                onChange={(e) => setStatusName(e.target.value)}
                placeholder="e.g., Testing, Deployed, Archived"
                autoFocus
                disabled={loading}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !statusName.trim()}
            >
              <FiPlus />
              {loading ? 'Adding...' : 'Add Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStatusModal;
