import React from 'react';
import { FiEdit2, FiTrash2, FiFolder, FiFileText } from 'react-icons/fi';
import './Departments.css';

const DepartmentCard = ({ department, onEdit, onDelete }) => {
  return (
    <div className="department-card">
      <div className="card-header">
        <div className="header-left">
          <div className="department-icon">
            <FiFolder size={24} />
          </div>
          <div className="department-info">
            <h3 className="department-name">{department.DepartmentName}</h3>
            <span className="department-id">ID: {department.DepartmentID}</span>
          </div>
        </div>
        <div className="card-actions">
          <button
            className="btn-icon btn-edit"
            onClick={() => onEdit(department)}
            title="Edit department"
            aria-label="Edit department"
          >
            <FiEdit2 size={16} />
          </button>
          <button
            className="btn-icon btn-delete"
            onClick={() => onDelete(department.DepartmentID)}
            title="Delete department"
            aria-label="Delete department"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {department.Description && (
        <div className="card-description">
          <FiFileText size={14} />
          <p>{department.Description}</p>
        </div>
      )}

      {!department.Description && (
        <div className="no-description">
          <FiFileText size={14} />
          <span>No description provided</span>
        </div>
      )}
    </div>
  );
};

export default DepartmentCard;
