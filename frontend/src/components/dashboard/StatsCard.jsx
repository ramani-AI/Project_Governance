// # frontend/src/components/dashboard/StatsCard.jsx
import './Dashboard.css'

export const StatsCard = ({ title, value, icon, color }) => {
  return (
    <div className="stats-card" style={{ borderLeftColor: color }}>
      <div className="stats-icon">{icon}</div>
      <div className="stats-content">
        <p className="stats-value">{value}</p>
        <p className="stats-title">{title}</p>
      </div>
    </div>
  )
}

export default StatsCard
