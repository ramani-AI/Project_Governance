import { useAppContext } from '../../hooks/useAppContext'
import { 
  FaTachometerAlt, 
  FaProjectDiagram, 
  FaUsers, 
  FaBuilding, 
  FaCog 
} from 'react-icons/fa'
import '../../styles/components.css';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
  { id: 'projects', label: 'Projects', icon: <FaProjectDiagram /> },
  { id: 'employees', label: 'Employees', icon: <FaUsers /> },
  { id: 'departments', label: 'Departments', icon: <FaBuilding /> },
  { id: 'settings', label: 'Settings', icon: <FaCog /> }
]

export const Sidebar = ({ isOpen }) => {
  const { currentPage, navigateTo } = useAppContext()

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => navigateTo(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
