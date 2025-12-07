import '../../styles/components.css';

export const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-container">

      {/* 3D Cube Loader */}
      <div className="cube-loader">
        <div className="cube">
          <div className="side front"></div>
          <div className="side back"></div>
          <div className="side right"></div>
          <div className="side left"></div>
          <div className="side top"></div>
          <div className="side bottom"></div>
        </div>
      </div>

      <p className="loading-text">{message}</p>
    </div>
  )
}

export const LoadingOverlay = ({ isLoading, message = 'Loading...' }) => {
  if (!isLoading) return null

  return (
    <div className="loading-overlay">
      <Loading message={message} />
    </div>
  )
}

export default Loading
