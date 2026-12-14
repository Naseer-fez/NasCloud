import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../utils/theme';
import { API_BASE_URL, ALLOW_USERS_KEY, AUTH_TOKEN_KEY, MAIN_USERNAME_KEY, MAIN_PASSWORD_KEY, MAIN_API_KEY_STORAGE, MAIN_ACCESS_CODE_KEY, MAIN_TOKEN_KEY, SINGLE_USER_ID } from '../../config';
import { saveBackendUrl } from '../../api/backendUrl';
import { logFez } from '../../utils/testLogger';
import styles from './DualLogin.module.css';
import NasCloudLogo from '../../components/common/NasCloudLogo';

export default function DualLogin() {
  const { login, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('nascloud_remember_me') !== 'false';
  });

  const [mode, setMode] = useState(() => {
    return localStorage.getItem('nascloud_last_login_mode') || 'access';
  });
  const [clipState, setClipState] = useState(() => {
    const lastMode = localStorage.getItem('nascloud_last_login_mode');
    return (lastMode === 'admin' || lastMode === 'register') ? 'revealed' : 'clippedLeft';
  });

  // Access Drive state (remembered from cache)
  const [accessCode, setAccessCode] = useState(() => {
    return localStorage.getItem(MAIN_ACCESS_CODE_KEY) || '';
  });
  const [accessPassword, setAccessPassword] = useState(() => {
    const shouldRemember = localStorage.getItem('nascloud_remember_me') !== 'false';
    return shouldRemember ? (localStorage.getItem('cached_access_password') || '') : '';
  });
  const [accessLoading, setAccessLoading] = useState(false);
  const [accessError, setAccessError] = useState('');

  // Admin Registration state
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');

  // Admin Login state (remembered from cache)
  const [adminUsername, setAdminUsername] = useState(() => {
    return localStorage.getItem(MAIN_USERNAME_KEY) || '';
  });
  const [adminPassword, setAdminPassword] = useState(() => {
    const shouldRemember = localStorage.getItem('nascloud_remember_me') !== 'false';
    return shouldRemember ? (localStorage.getItem(MAIN_PASSWORD_KEY) || '') : '';
  });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Auto-redirect if already authenticated or admin session exists
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
      return;
    }

    const lastMode = localStorage.getItem('nascloud_last_login_mode');
    if (lastMode === 'admin') {
      const storedUsername = localStorage.getItem(MAIN_USERNAME_KEY);
      const storedPassword = localStorage.getItem(MAIN_PASSWORD_KEY);
      if (storedUsername && storedPassword) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, navigate]);

  // Coordinated mode switching function
  const changeMode = (newMode) => {
    localStorage.setItem('nascloud_last_login_mode', newMode);
    if (newMode === 'admin') {
      const storedUsername = localStorage.getItem(MAIN_USERNAME_KEY);
      const storedPassword = localStorage.getItem(MAIN_PASSWORD_KEY);
      if (storedUsername && storedPassword) {
        addToast('Admin session restored. Redirecting to Dashboard...', 'success');
        navigate('/dashboard');
        return;
      }
    }

    if (newMode === 'access') {
      if (mode !== 'access') {
        setClipState('clippedRight');
        setMode('access');
        setTimeout(() => {
          setClipState('clippedLeft');
        }, 350);
      }
    } else {
      if (mode === 'access') {
        setClipState('revealed');
      }
      setMode(newMode);
    }
  };

  // Handle Access Drive submit
  const handleAccessSubmit = async (e) => {
    e.preventDefault();
    if (!accessCode.trim()) {
      setAccessError('Please enter your access code.');
      return;
    }

    setAccessLoading(true);
    setAccessError('');

    try {
      // 1. Authenticate via Main Server
      const queryParams = new URLSearchParams({ code: accessCode.trim() });
      if (accessPassword) {
        queryParams.append('userpassword', accessPassword);
      }

      const loginRes = await fetch(`${API_BASE_URL}/login/url/?${queryParams.toString()}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!loginRes.ok) {
        const errData = await loginRes.json().catch(() => ({}));
        throw new Error(errData.return || 'Authentication failed. Invalid code or password.');
      }
      const loginData = await loginRes.json();
      const token = loginData.return;

      // 2. Get backend URL
      const urlRes = await fetch(`${API_BASE_URL}/url/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'code': accessCode.trim(),
          'auth': token
        }
      });

      if (!urlRes.ok) {
        const errData = await urlRes.json().catch(() => ({}));
        throw new Error(errData.return || 'Failed to retrieve server URL.');
      }
      const urlData = await urlRes.json();
      const backendUrl = saveBackendUrl(urlData.url);
      const allowUsers = urlData.allowusers !== undefined ? urlData.allowusers : true;

      // 3. Store backend URL, credentials & session info
      localStorage.setItem('nascloud_last_login_mode', 'access');
      localStorage.setItem('nascloud_remember_me', String(rememberMe));

      if (rememberMe) {
        localStorage.setItem(MAIN_ACCESS_CODE_KEY, accessCode.trim());
        if (accessPassword) {
          localStorage.setItem('cached_access_password', accessPassword);
        } else {
          localStorage.removeItem('cached_access_password');
        }
      } else {
        localStorage.removeItem(MAIN_ACCESS_CODE_KEY);
        localStorage.removeItem('cached_access_password');
      }

      localStorage.setItem(MAIN_TOKEN_KEY, token);
      localStorage.setItem(ALLOW_USERS_KEY, String(!!allowUsers));
      logFez('Main server resolved backend URL', { backendUrl, allowUsers });

      if (allowUsers) {
        // Multi-user mode: redirect to client registration
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        navigate('/client-register');
      } else {
        // Single-user mode: log in directly
        login(token, SINGLE_USER_ID);
        addToast('Welcome to your drive!', 'success');
        navigate('/');
      }
    } catch (err) {
      logFez('Access drive failed', err.message);
      setAccessError(err.message || 'Access verification failed.');
    } finally {
      setAccessLoading(false);
    }
  };

  // Handle Admin Registration submit
  const handleRegSubmit = async (e) => {
    e.preventDefault();
    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      setRegError('All fields are required for registration.');
      return;
    }

    setRegLoading(true);
    setRegError('');

    try {
      const response = await fetch(`${API_BASE_URL}/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.return || 'Registration failed.');
      }

      const data = await response.json();

      // Store session info & credentials from structured JSON response
      localStorage.setItem(MAIN_USERNAME_KEY, regUsername);
      localStorage.setItem(MAIN_PASSWORD_KEY, regPassword);
      localStorage.setItem(MAIN_API_KEY_STORAGE, data.api_key || '');
      localStorage.setItem(MAIN_ACCESS_CODE_KEY, data.code || '');

      addToast('Registration successful! Redirecting to dashboard...', 'success');
      navigate('/dashboard');
    } catch (err) {
      logFez('Admin registration failed', err.message);
      setRegError(err.message || 'Registration failed.');
    } finally {
      setRegLoading(false);
    }
  };

  // Handle Admin Login submit
  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    if (!adminUsername.trim() || !adminPassword) {
      setAdminError('Please enter username and password.');
      return;
    }

    setAdminLoading(true);
    setAdminError('');

    try {
      const response = await fetch(`${API_BASE_URL}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.return || 'Login failed.');
      }

      const data = await response.json();

      // Store session info & credentials from structured JSON response
      localStorage.setItem('nascloud_last_login_mode', 'admin');
      localStorage.setItem('nascloud_remember_me', String(rememberMe));

      if (rememberMe) {
        localStorage.setItem(MAIN_USERNAME_KEY, adminUsername.trim());
        localStorage.setItem(MAIN_PASSWORD_KEY, adminPassword);
      } else {
        localStorage.removeItem(MAIN_USERNAME_KEY);
        localStorage.removeItem(MAIN_PASSWORD_KEY);
      }

      localStorage.setItem(MAIN_API_KEY_STORAGE, data.api_key || '');
      localStorage.setItem(MAIN_ACCESS_CODE_KEY, data.code || '');

      addToast('Admin login successful! Redirecting to dashboard...', 'success');
      navigate('/dashboard');
    } catch (err) {
      logFez('Admin login failed', err.message);
      setAdminError(err.message || 'Login failed.');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Link to="/home" className={styles.homeLink}>← Back to Home</Link>
      
      <button
        onClick={toggleTheme}
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          zIndex: 100,
          background: 'var(--bg-elevated)',
          border: '1.5px solid var(--border-visible)',
          borderRadius: 'var(--radius-sketch-btn)',
          padding: '6px 12px',
          cursor: 'pointer',
          color: 'var(--text-primary)',
          boxShadow: '2px 2px 0px var(--border-visible)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'rotate(-1deg)'
        }}
        title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Shared Toggle Switch */}
      <div className={styles.switchBox}>
        <label className={styles.switch}>
          <input
            type="checkbox"
            className={styles.toggle}
            checked={mode === 'admin' || mode === 'register'}
            onChange={(e) => changeMode(e.target.checked ? 'admin' : 'access')}
          />
          <span className={styles.slider}></span>
          <span className={styles.cardSide}></span>
        </label>
      </div>

      {/* LAYER 1: User / Access Drive (Dark Forest Theme) */}
      <div className={styles.userLayer}>
        <div className={styles.singleWrapper}>
          <div className={styles.cardContent}>
            <div className={styles.formContent}>
              <div className={styles.brandHeader}>
                  <NasCloudLogo size={52} className={styles.logoImg} />
                <h1>Access Drive</h1>
              </div>

              <div className={styles.formWrapper}>
                <h2 className={styles.paneTitle}>Secure Drive Access</h2>
                <p className={styles.paneSubtitle}>Enter the access code provided by the server owner</p>

                <form onSubmit={handleAccessSubmit}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Access Code</label>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Enter your server access code"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      disabled={accessLoading || mode !== 'access'}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Password (Optional)</label>
                    <input
                      type="password"
                      className={styles.input}
                      placeholder="••••••••"
                      value={accessPassword}
                      onChange={(e) => setAccessPassword(e.target.value)}
                      disabled={accessLoading || mode !== 'access'}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0 14px 0' }}>
                    <input
                      type="checkbox"
                      id="rememberAccess"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={accessLoading || mode !== 'access'}
                      style={{
                        accentColor: 'var(--sticky-yellow)',
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer'
                      }}
                    />
                    <label
                      htmlFor="rememberAccess"
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '1.05rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      Remember me on this device
                    </label>
                  </div>

                  {accessError && <p className={styles.errorMessage}>{accessError}</p>}

                  <button type="submit" className={styles.primaryBtn} disabled={accessLoading || mode !== 'access'}>
                    {accessLoading ? 'Connecting...' : 'Access Drive'}
                  </button>

                  <div className={styles.toggleText}>
                    <button type="button" onClick={() => navigate('/forgot-code')} className={styles.inlineBtn} disabled={mode !== 'access'}>
                      Forgot your code?
                    </button>
                  </div>
                </form>
              </div>

              <div className={styles.switchModeBox}>
                <button type="button" onClick={() => changeMode('admin')} className={styles.glowBtn} disabled={mode !== 'access'}>
                  Admin Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LAYER 2: Admin Login / Register (Dark Forest Theme, Wiped) */}
      <div 
        className={`${styles.adminLayer} ${
          clipState === 'revealed' ? styles.wipedActive : 
          clipState === 'clippedRight' ? styles.wipedRight : 
          styles.wipedLeft
        }`}
      >
        <div className={styles.singleWrapper}>
          <div className={styles.cardContent}>
            {mode === 'register' ? (
              <div className={styles.formContent}>
                <div className={styles.brandHeader}>
                    <NasCloudLogo size={52} className={styles.logoImg} />
                  <h1>Admin Registration</h1>
                </div>

                <div className={styles.formWrapper}>
                  <h2 className={styles.paneTitle}>Create Owner Account</h2>
                  <p className={styles.paneSubtitle}>Sign up to the Central Server to generate API Keys</p>

                  <form onSubmit={handleRegSubmit}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Username</label>
                      <input
                        type="text"
                        className={styles.input}
                        placeholder="Admin username"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        disabled={regLoading || mode === 'access'}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Email Address</label>
                      <input
                        type="email"
                        className={styles.input}
                        placeholder="name@domain.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        disabled={regLoading || mode === 'access'}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Password</label>
                      <input
                        type="password"
                        className={styles.input}
                        placeholder="••••••••"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        disabled={regLoading || mode === 'access'}
                      />
                    </div>

                    {regError && <p className={styles.errorMessage}>{regError}</p>}

                    <button type="submit" className={styles.primaryBtn} disabled={regLoading || mode === 'access'}>
                      {regLoading ? 'Registering...' : 'Create Account'}
                    </button>

                    <div className={styles.toggleText}>
                      <span>Already have an account? <button type="button" onClick={() => changeMode('admin')} className={styles.inlineBtn} disabled={mode === 'access'}>Sign In</button></span>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <div className={styles.formContent}>
                <div className={styles.brandHeader}>
                    <NasCloudLogo size={52} className={styles.logoImg} />
                  <h1>Admin Login</h1>
                </div>

                <div className={styles.formWrapper}>
                  <h2 className={styles.paneTitle}>Server Administrator</h2>
                  <p className={styles.paneSubtitle}>Sign in to your Central Server Dashboard</p>

                  <form onSubmit={handleAdminLoginSubmit}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Username</label>
                      <input
                        type="text"
                        className={styles.input}
                        placeholder="Admin username"
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        disabled={adminLoading || mode === 'access'}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Password</label>
                      <input
                        type="password"
                        className={styles.input}
                        placeholder="••••••••"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        disabled={adminLoading || mode === 'access'}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0 14px 0' }}>
                      <input
                        type="checkbox"
                        id="rememberAdmin"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        disabled={adminLoading || mode === 'access'}
                        style={{
                          accentColor: 'var(--sticky-yellow)',
                          width: '18px',
                          height: '18px',
                          cursor: 'pointer'
                        }}
                      />
                      <label
                        htmlFor="rememberAdmin"
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.05rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          userSelect: 'none'
                        }}
                      >
                        Remember me on this device
                      </label>
                    </div>

                    {adminError && <p className={styles.errorMessage}>{adminError}</p>}

                    <button type="submit" className={styles.primaryBtn} disabled={adminLoading || mode === 'access'}>
                      {adminLoading ? 'Logging in...' : 'Login to Dashboard'}
                    </button>

                    <div className={styles.toggleText}>
                      <span>New to PersonalDrive? <button type="button" onClick={() => changeMode('register')} className={styles.inlineBtn} disabled={mode === 'access'}>Register</button></span>
                    </div>
                  </form>
                </div>

                <div className={styles.switchModeBox}>
                  <button type="button" onClick={() => changeMode('access')} className={styles.secondaryBtn} disabled={mode === 'access'}>
                    Are you a User?
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
