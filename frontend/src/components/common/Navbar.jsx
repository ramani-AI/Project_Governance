import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useAppContext } from '../../hooks/useAppContext'
import '../../styles/components.css';

export const Navbar = () => {
  const { user, logout } = useAuth()
  const { toggleSidebar } = useAppContext()
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-left">
          <button className="hamburger-btn" onClick={toggleSidebar}>
            ☰
          </button>
          <h1 className="app-title">Project Governance</h1>
        </div>

        <div className="navbar-right">
          <div className="user-profile">
            <button 
              className="profile-btn"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            >
              <span className="user-avatar">{user?.Name?.charAt(0).toUpperCase()}</span>
              <span className="user-name">{user?.Name}</span>
              <span className="dropdown-icon">▼</span>
            </button>

            {profileMenuOpen && (
              <div className="profile-menu">
                <div className="profile-menu-header">
                  <strong>{user?.Name}</strong>
                  <small>{user?.Email}</small>
                </div>
                <hr />
                <a href="#" onClick={() => { setProfileMenuOpen(false) }}>
                  Change Password
                </a>
                <a href="#" onClick={() => { setProfileMenuOpen(false) }}>
                  Profile Settings
                </a>
                <hr />
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
