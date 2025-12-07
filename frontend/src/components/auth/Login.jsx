// frontend/src/components/auth/Login.jsx
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { ErrorAlert } from '../common/ErrorAlert';
import './Auth.css';

// Import local images from ./images
import bgImage from './images/alpago-login-bg.jpg';
import villaImage from './images/alpago-villa.jpg';
import supercarImage from './images/alpago-supercar.jpg';

export const Login = ({ onSignUpClick, onForgotClick }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user, token } = await authService.login(
        formData.email,
        formData.password
      );
      login(user, token);
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lux-auth-page">
      {/* Blurred background image via inline style */}
      <div
        className="lux-auth-bg"
        style={{ backgroundImage: `url(${bgImage})` }}
      />

      <div className="lux-auth-shell">
        <div className="lux-auth-glow" />
        <div className="lux-auth-card">
          <div className="lux-auth-header">
            <div className="lux-logo-mark">A</div>
            <div className="lux-logo-text">
              <span className="lux-logo-main">ALPAGO GROUP</span>
              <span className="lux-logo-sub">
                LUXURY REAL ESTATE | SUPERCARS | DESIGN &amp; BUILD
              </span>
            </div>
          </div>

          <div className="lux-auth-body">
            {/* Left imagery uses imported images */}
            <div className="lux-auth-media">
              <div
                className="lux-media-card top"
                style={{ backgroundImage: `url(${villaImage})` }}
              />
              <div
                className="lux-media-card bottom"
                style={{ backgroundImage: `url(${supercarImage})` }}
              />
            </div>

            {/* Right form */}
            <div className="lux-auth-form-panel">
              <h2 className="lux-form-title">Welcome back</h2>
              <p className="lux-form-subtitle">
                Sign in to access your project governance dashboard.
              </p>

              {error && (
                <div className="lux-error-wrap">
                  <ErrorAlert message={error} />
                </div>
              )}

              <form className="lux-auth-form" onSubmit={handleSubmit}>
                <div className="lux-form-group">
                  <label htmlFor="email">Username</label>
                  <div className="lux-input-wrap">
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@alpago.com"
                      autoComplete="username"
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="lux-form-group">
                  <label htmlFor="password">Password</label>
                  <div className="lux-input-wrap">
                    <input
                      id="password"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      disabled={loading}
                      required
                    />
                    <span className="lux-input-icon">⦿</span>
                  </div>
                </div>

                <div className="lux-form-actions">
                  <button
                    type="submit"
                    className="lux-btn lux-btn-gold"
                    disabled={loading}
                  >
                    {loading ? 'Signing in…' : 'Login'}
                  </button>
                  <button
                    type="button"
                    className="lux-link-sm"
                    onClick={onForgotClick}
                    disabled={loading}
                  >
                    Forgot password
                  </button>
                </div>
              </form>

              <div className="lux-auth-footer">
                <span>Don&apos;t have an account?</span>
                <button
                  type="button"
                  className="lux-link-sm lux-link-accent"
                  onClick={onSignUpClick}
                  disabled={loading}
                >
                  Request access
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
