// frontend/src/components/dashboard/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import { 
  FiUsers, FiBriefcase, FiCheckCircle, FiAlertCircle, 
  FiUserPlus, FiCalendar, FiClock
} from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import { assignmentService } from '../../services/assignmentService';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalEmployees: 0,
    // activeProjects: 0,
    completedProjects: 0,
    totalDepartments: 0,
    utilizationRate: 0
  });
  const [openPositions, setOpenPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [projectsData, employeesData, departmentsData, openPositionsData] = await Promise.allSettled([
        projectService.getProjectsWithAssignments(0, 200).catch(() => ({ items: [] })),
        employeeService.getEmployees(0, 10000).catch(() => ({ items: [] })),
        departmentService.getDepartments(0, 100).catch(() => ({ items: [] })),
        assignmentService.getOpenPositions(0, 1000).catch(() => [])
      ]);

      // Extract values from settled promises
      const projects = projectsData.status === 'fulfilled' ? (projectsData.value?.items || []) : [];
      const employees = employeesData.status === 'fulfilled' ? (employeesData.value?.items || []) : [];
      const departments = departmentsData.status === 'fulfilled' ? (departmentsData.value?.items || []) : [];
      const positions = openPositionsData.status === 'fulfilled' ? openPositionsData.value : [];

      // Calculate stats
      // const activeProjects = projects.filter(
      //   p => p.ProjectStatus === 'In Progress' || p.ProjectStatus === 'Open'
      // ).length;

      const completedProjects = projects.filter(
        p => p.ProjectStatus === 'Completed'
      ).length;

      const totalAllocation = projects.reduce((sum, p) => {
        return sum + (p.TotalAllocation || 0);
      }, 0);

      const maxPossibleAllocation = employees.length * 100;
      const utilizationRate = maxPossibleAllocation > 0 
        ? Math.round((totalAllocation / maxPossibleAllocation) * 100) 
        : 0;

      setStats({
        totalProjects: projects.length,
        totalEmployees: employees.length,
        // activeProjects,
        completedProjects,
        totalDepartments: departments.length,
        utilizationRate
      });

      setOpenPositions(positions);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 'N/A';
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (days < 30) return `${days} days`;
    const months = Math.floor(days / 30);
    return `${months} ${months === 1 ? 'month' : 'months'}`;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p className="dashboard-subtitle">
          Real-time insights into projects, resources, and performance
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Section: Stats Cards */}
        <div className="dashboard-left">
          <div className="stats-grid-vertical">
            {/* Total Projects */}
            <div className="stat-card primary">
              <div className="stat-icon">
                <FiBriefcase />
              </div>
              <div className="stat-content">
                <h3>{stats.totalProjects}</h3>
                <p>Total Projects</p>
              </div>
            </div>

            {/* Total Employees */}
            <div className="stat-card success">
              <div className="stat-icon">
                <FiUsers />
              </div>
              <div className="stat-content">
                <h3>{stats.totalEmployees}</h3>
                <p>Total Employees</p>
                <span className="stat-meta">{stats.totalDepartments} departments</span>
              </div>
            </div>

            {/* Active Projects */}
            {/* <div className="stat-card warning">
              <div className="stat-icon">
                <FiAlertCircle />
              </div>
              <div className="stat-content">
                <h3>{stats.activeProjects}</h3>
                <p>Active Projects</p>
                <span className="stat-meta">In progress</span>
              </div>
            </div> */}

            {/* Resource Utilization */}
            <div className="stat-card info">
              <div className="stat-icon">
                <FiCheckCircle />
              </div>
              <div className="stat-content">
                <h3>{stats.utilizationRate}%</h3>
                <p>Resource Utilization</p>
                <span className={`stat-change ${stats.utilizationRate > 85 ? 'negative' : 'positive'}`}>
                  {stats.utilizationRate > 85 ? 'High' : 'Optimal'}
                </span>
              </div>
            </div>

            {/* Open Positions Count */}
            <div className="stat-card danger">
              <div className="stat-icon">
                <FiUserPlus />
              </div>
              <div className="stat-content">
                <h3>{openPositions.length}</h3>
                <p>Open Positions</p>
                <span className="stat-meta">Need to fill</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: HR Resource Table */}
        <div className="dashboard-right">
          <div className="dashboard-section hr-section">
            <div className="section-header">
              <h2>
                <FiUserPlus />
                Open Positions - HR Requirements
              </h2>
              {/* <p>All unfilled resource requirements across projects (EmployeeID = NULL)</p> */}
            </div>

            <div className="table-container">
              {openPositions.length > 0 ? (
                <table className="resource-table">
                  <thead>
                    <tr>
                      <th>Assignment ID</th>
                      <th>Project</th>
                      <th>Role / Position</th>
                      <th className="text-center">Allocation</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {openPositions.map((position) => (
                      <tr key={position.AssignmentID}>
                        <td>
                          <span className="assignment-id">{position.AssignmentID}</span>
                        </td>
                        <td>
                          <div className="project-cell">
                            <div className="project-name">{position.ProjectName}</div>
                            <div className="project-id">{position.ProjectID}</div>
                          </div>
                        </td>
                        <td>
                          <span className="role-badge">{position.Role}</span>
                        </td>
                        <td className="text-center">
                          <span className="allocation-badge">
                            {position.AllocationPercent}%
                          </span>
                        </td>
                        <td>
                          <div className="date-cell">
                            <FiCalendar size={14} />
                            {formatDate(position.StartDate)}
                          </div>
                        </td>
                        <td>
                          <div className="date-cell">
                            <FiCalendar size={14} />
                            {formatDate(position.EndDate)}
                          </div>
                        </td>
                        <td>
                          <div className="duration-cell">
                            <FiClock size={14} />
                            {calculateDuration(position.StartDate, position.EndDate)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <FiCheckCircle size={48} />
                  <p>All positions filled!</p>
                  <span>No open resource requirements at the moment</span>
                </div>
              )}
            </div>

            {openPositions.length > 0 && (
              <div className="table-footer">
                <p>Showing {openPositions.length} open position{openPositions.length !== 1 ? 's' : ''}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
