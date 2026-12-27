import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  API_BASE_URL,
  fetchAdditionChallenge,
  loginAdminAccount,
  setStoredAdminToken,
} from '../services/portfolioApi';
import './admin.css';

const getChallengeLoadError = (err) => {
  const isRemoteHost =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  if (isRemoteHost && API_BASE_URL.includes('localhost')) {
    return 'No production backend URL is configured for this deployed site yet. Deploy backend/ and set VITE_API_URL in Vercel, or use http://localhost:5173/admin while running locally.';
  }

  return err?.message
    ? `Unable to load security verification (${err.message}). Ensure backend is running on ${API_BASE_URL}.`
    : `Unable to load security verification from ${API_BASE_URL}. Ensure the backend server is running.`;
};

export default function AdminLogin({ onLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('pravesh.official77@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [challengeToken, setChallengeToken] = useState('');
  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [additionAnswer, setAdditionAnswer] = useState('');
  const [challengeLoading, setChallengeLoading] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshChallenge = useCallback(async () => {
    setChallengeLoading(true);
    try {
      const challenge = await fetchAdditionChallenge();
      setChallengeToken(challenge.challengeToken);
      setChallengeQuestion(challenge.question);
      setAdditionAnswer('');
    } catch (err) {
      setError(getChallengeLoadError(err));
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdditionChallenge()
      .then((challenge) => {
        if (!cancelled) {
          setChallengeToken(challenge.challengeToken);
          setChallengeQuestion(challenge.question);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getChallengeLoadError(err));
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

    if (!challengeToken || !additionAnswer.trim()) {
      setError('Please enter the correct sum for the addition security check.');
      return;
    }

    setLoading(true);
    try {
      const session = await loginAdminAccount({
        email: email.trim(),
        password,
        challengeToken,
        additionAnswer: additionAnswer.trim(),
        website: honeypot,
      });
      setStoredAdminToken(session.accessToken, session.expiresAt);
      onLoginSuccess(session);
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please verify your password and addition answer.'
      );
      await refreshChallenge();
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
            Secured with Supabase Auth, server-verified addition challenge, single-use signed
            tokens, and brute-force lockout protection.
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
              <label htmlFor="admin-addition-input" className="admin-label">
                Security Check (Addition)
              </label>
              <div className="admin-addition-box">
                <div className="admin-addition-question">
                  <Calculator size={16} style={{ color: '#A5C8D6', flexShrink: 0 }} aria-hidden="true" />
                  <span>{challengeQuestion || 'Loading problem...'}</span>
                </div>

                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={refreshChallenge}
                  disabled={challengeLoading}
                  aria-label="Generate new addition problem"
                >
                  <RefreshCw size={15} className={challengeLoading ? 'animate-spin' : ''} />
                  <span>New Sum</span>
                </button>
              </div>

              <input
                id="admin-addition-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                maxLength={4}
                placeholder="Enter the sum"
                className="admin-input"
                value={additionAnswer}
                onChange={(e) => setAdditionAnswer(e.target.value.replace(/[^0-9]/g, ''))}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !challengeToken}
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
            <span>Session automatically clears when this browser tab closes.</span>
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
