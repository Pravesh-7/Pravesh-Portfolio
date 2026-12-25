import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Loader2, AlertCircle } from 'lucide-react';
import { loginAdminAccount, setStoredAdminToken } from '../services/portfolioApi';
import './admin.css';

export default function AdminLogin({ onLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('pravesh.official77@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setLoading(true);
    try {
      const session = await loginAdminAccount({ email: email.trim(), password });
      setStoredAdminToken(session.accessToken);
      onLoginSuccess(session);
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please verify your Supabase Admin credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell">
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-badge">
            <Lock size={13} strokeWidth={2} aria-hidden="true" />
            <span>Admin Studio</span>
          </div>

          <h1 className="admin-login-title">Portfolio Sign In</h1>
          <p className="admin-login-subtitle">
            Authenticate with your Supabase administrator account to edit sections, upload
            media to Cloudinary, and manage messages.
          </p>

          {error && (
            <div className="admin-alert admin-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label htmlFor="admin-email" className="admin-label">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                className="admin-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="admin-password" className="admin-label">
                Password
              </label>
              <div className="admin-password-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="admin-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your Supabase password"
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="admin-btn admin-btn--primary admin-btn--full"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Admin Portal</span>
              )}
            </button>
          </form>

          <a
            href="/"
            className="admin-back-link"
            onClick={(event) => {
              if (onBackToSite) {
                event.preventDefault();
                onBackToSite();
              }
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to Public Portfolio</span>
          </a>
        </div>
      </div>
    </div>
  );
}
