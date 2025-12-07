import '../../styles/components.css';

export const ErrorAlert = ({ error, onDismiss }) => {
  if (!error) return null

  return (
    <div className="error-alert">
      <span className="error-icon">⚠️</span>
      <span className="error-message">{error}</span>
      {onDismiss && (
        <button className="error-dismiss" onClick={onDismiss}>
          ✕
        </button>
      )}
    </div>
  )
}

export const SuccessAlert = ({ message, onDismiss }) => {
  if (!message) return null

  return (
    <div className="success-alert">
      <span className="success-icon">✓</span>
      <span className="success-message">{message}</span>
      {onDismiss && (
        <button className="alert-dismiss" onClick={onDismiss}>
          ✕
        </button>
      )}
    </div>
  )
}

export default ErrorAlert
