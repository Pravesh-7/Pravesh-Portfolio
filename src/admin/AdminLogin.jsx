import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  fetchAuthCaptcha,
  loginAdminAccount,
  setStoredAdminToken,
} from '../services/portfolioApi';
import './admin.css';

export default function AdminLogin({ onLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('pravesh.official77@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const challenge = await fetchAuthCaptcha();
      setCaptchaToken(challenge.captchaToken);
      setCaptchaImage(challenge.imageDataUri);
      setCaptchaAnswer('');
    } catch {
      setError('Unable to load security CAPTCHA from backend. Please ensure backend is running.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAuthCaptcha()
      .then((challenge) => {
        if (!cancelled) {
          setCaptchaToken(challenge.captchaToken);
          setCaptchaImage(challenge.imageDataUri);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load security CAPTCHA from backend. Please verify backend API.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    if (!captchaToken || !captchaAnswer.trim()) {
      setError('Please enter the 6-character security CAPTCHA code.');
      return;
    }

    setLoading(true);
    try {
      const session = await loginAdminAccount({
        email: email.trim(),
        password,
        captchaToken,
        captchaAnswer: captchaAnswer.trim(),
        website: honeypot,
      });
      setStoredAdminToken(session.accessToken, session.expiresAt);
      onLoginSuccess(session);
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please check your password and CAPTCHA code.'
      );
      await refreshCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-shell" aria-labelledby="admin-login-heading">
      <div className="container admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-badge">
            <Lock size={13} strokeWidth={2} aria-hidden="true" />
            <span>Protected Admin Access</span>
          </div>

          <h1 id="admin-login-heading" className="admin-login-title">
            Admin Portal Sign In
          </h1>
          <p className="admin-login-subtitle">
            Protected by Supabase Auth, server-verified visual CAPTCHA, single-use challenge tokens,
            and brute-force lockout.
          </p>

          {error && (
            <div className="admin-alert admin-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="admin-honeypot" aria-hidden="true">
              <label htmlFor="admin-website">Website</label>
              <input
                id="admin-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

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

            <div className="admin-form-group">
              <label htmlFor="admin-captcha-input" className="admin-label">
                Security Verification (CAPTCHA)
              </label>
              <div className="admin-captcha-box">
                {captchaImage ? (
                  <img
                    src={captchaImage}
                    alt="Visual security CAPTCHA characters"
                    className="admin-captcha-image"
                  />
                ) : (
                  <div
                    className="admin-captcha-image"
                    style={{ display: 'grid', placeItems: 'center', fontSize: '0.78rem' }}
                  >
                    Loading CAPTCHA...
                  </div>
                )}

                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={refreshCaptcha}
                  disabled={captchaLoading}
                  aria-label="Refresh security CAPTCHA"
                >
                  <RefreshCw size={15} className={captchaLoading ? 'animate-spin' : ''} />
                  <span>New Code</span>
                </button>
              </div>

              <input
                id="admin-captcha-input"
                type="text"
                autoComplete="off"
                spellCheck={false}
                maxLength={8}
                placeholder="Type the 6 characters shown above"
                className="admin-input"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !captchaToken}
              className="admin-btn admin-btn--primary admin-btn--full"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Verifying & Signing In...</span>
                </>
              ) : (
                <span>Verify & Sign In</span>
              )}
            </button>
          </form>

          <div className="admin-security-note">
            <ShieldCheck size={15} style={{ color: '#A5C8D6', flexShrink: 0 }} />
            <span>Session automatically expires when this browser tab closes.</span>
          </div>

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
            <span>Back to Portfolio Sections</span>
          </a>
        </div>
      </div>
    </section>
  );
}
