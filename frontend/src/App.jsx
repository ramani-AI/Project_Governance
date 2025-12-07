import { useState, useEffect } from 'react'
import { useAuth } from './hooks/useAuth'
import { useAppContext } from './hooks/useAppContext'
import Navbar from './components/common/Navbar'
import Sidebar from './components/common/Sidebar'
import Dashboard from './components/dashboard/Dashboard'
import Projects from './components/projects/Projects'
import Employees from './components/employees/Employees'
import Departments from './components/departments/Departments'
import Login from './components/auth/Login'
import SignUp from './components/auth/SignUp'
import ForgotPassword from './components/auth/ForgotPassword'
import ChangePassword from './components/auth/ChangePassword'
import Loading from './components/common/Loading'
import './styles/App.css'
import './styles/components.css'
import './styles/responsive.css'

function App() {
  const { user, isLoading, isAuthenticated } = useAuth()
  const { sidebarOpen, currentPage, modalType, closeModal } = useAppContext()
  const [authPage, setAuthPage] = useState('login')
  const [changePassOpen, setChangePassOpen] = useState(false)

  useEffect(() => {
    // Listen for change password from navbar
    document.addEventListener('openChangePassword', () => {
      setChangePassOpen(true)
    })
  }, [])

  if (isLoading) {
    return <Loading message="Loading application..." />
  }

  // Auth pages - not logged in
  if (!isAuthenticated) {
    return (
      <div id="auth-container">
        {authPage === 'login' && (
          <Login
            onSignUpClick={() => setAuthPage('signup')}
            onForgotClick={() => setAuthPage('forgot')}
          />
        )}
        {authPage === 'signup' && (
          <SignUp
            onLoginClick={() => setAuthPage('login')}
          />
        )}
        {authPage === 'forgot' && (
          <ForgotPassword
            onLoginClick={() => setAuthPage('login')}
          />
        )}
      </div>
    )
  }

  // Main app layout - logged in
  return (
    <div id="root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar isOpen={sidebarOpen} />
        <main className="main-content">
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'projects' && <Projects />}
          {currentPage === 'employees' && <Employees />}
          {currentPage === 'departments' && <Departments />}
          {currentPage === 'settings' && (
            <div className="page-container">
              <h1>Settings</h1>
              <button 
                className="btn btn-primary"
                onClick={() => setChangePassOpen(true)}
              >
                Change Password
              </button>
            </div>
          )}
        </main>
      </div>

      {changePassOpen && (
        <ChangePassword
          onClose={() => setChangePassOpen(false)}
        />
      )}
    </div>
  )
}

export default App
