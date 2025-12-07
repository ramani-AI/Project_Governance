import React from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiUser,
  FiMail,
  FiBriefcase,
  FiFolder,
  FiCheckCircle,
  FiXCircle,
  FiClock,
} from 'react-icons/fi';
import './Employees.css';

const EmployeeCard = ({ employee, onEdit, onDelete }) => {
  const getStatusIcon = (status) => {
    const lower = status?.toLowerCase() || '';
    if (lower === 'active') return <FiCheckCircle size={14} />;
    if (lower === 'inactive') return <FiXCircle size={14} />;
    return <FiClock size={14} />;
  };

  const getStatusClass = (status) => {
    const lower = status?.toLowerCase() || '';
    if (lower === 'active') return 'status-active';
    if (lower === 'inactive') return 'status-inactive';
    return 'status-leave';
  };

  return (
    <div className="employee-card">
      <div className="card-header">
        <div className="header-left">
          <div className="employee-avatar">
            <FiUser size={24} />
          </div>
          <div className="employee-info">
            <h3 className="employee-name">{employee.Name}</h3>
            <span className="employee-id">ID: {employee.EmployeeID}</span>
          </div>
        </div>
        <div className="card-actions">
          <button
            className="btn-icon btn-edit"
            onClick={() => onEdit(employee)}
            title="Edit employee"
            aria-label="Edit employee"
          >
            <FiEdit2 size={16} />
          </button>
          <button
            className="btn-icon btn-delete"
            onClick={() => onDelete(employee.EmployeeID)}
            title="Delete employee"
            aria-label="Delete employee"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      <div className="employee-details">
        <div className="detail-row">
          <FiBriefcase size={14} />
          <span className="detail-label">Designation:</span>
          <span className="detail-value">{employee.Designation}</span>
        </div>

        {employee.Email && (
          <div className="detail-row">
            <FiMail size={14} />
            <span className="detail-label">Email:</span>
            <span className="detail-value email">{employee.Email}</span>
          </div>
        )}

        {employee.DepartmentID && (
          <div className="detail-row">
            <FiFolder size={14} />
            <span className="detail-label">Department:</span>
            <span className="detail-value">{employee.DepartmentID}</span>
          </div>
        )}
      </div>

      <div className={`employee-status ${getStatusClass(employee.Status)}`}>
        {getStatusIcon(employee.Status)}
        <span>{employee.Status}</span>
      </div>
    </div>
  );
};

export default EmployeeCard;
