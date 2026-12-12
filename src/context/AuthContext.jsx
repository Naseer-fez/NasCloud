import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { 
  AUTH_TOKEN_KEY, 
  AUTH_USER_ID_KEY, 
  MAIN_ACCESS_CODE_KEY, 
  MAIN_TOKEN_KEY,
  CLIENT_BACKEND_URL_KEY,
  MAIN_USERNAME_KEY,
  MAIN_PASSWORD_KEY
} from '../config';
import { API_BASE_URL } from '../config';
import { centralResolve } from '../api/centralServer';
import { saveBackendUrl } from '../api/backendUrl';
import { logFez } from '../utils/testLogger';

const AuthContext = createContext(null);

const initialState = {
  token: null,
  userid: null,
  isAuthenticated: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        token: action.payload.token,
        userid: action.payload.userid,
        isAuthenticated: true,
      };
    case 'LOGOUT':
      return { ...initialState };
    case 'UPDATE_AUTH':
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState, () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const userid = localStorage.getItem(AUTH_USER_ID_KEY);
    if (token && userid !== null && userid !== undefined && userid !== '') {
      return {
        token,
        userid: parseInt(userid, 10),
        isAuthenticated: true,
      };
    }
    return initialState;
  });

  useEffect(() => {
    if (state.isAuthenticated && state.token) {
      localStorage.setItem(AUTH_TOKEN_KEY, state.token);
      localStorage.setItem(AUTH_USER_ID_KEY, String(state.userid));
    }
  }, [state.isAuthenticated, state.token, state.userid]);

  useEffect(() => {
    const handleUnauthorized = () => {
      logFez('Auth provider received unauthorized event');
      dispatch({ type: 'LOGOUT' });
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshBackendUrl = async () => {
      if (!state.isAuthenticated) return;

      const accessCode = localStorage.getItem(MAIN_ACCESS_CODE_KEY);
      if (!accessCode) return;

      try {
        const mainToken = localStorage.getItem(MAIN_TOKEN_KEY) || state.token || '';
        const result = await centralResolve(API_BASE_URL, accessCode, mainToken);
        if (cancelled || !result?.server_url) return;
        const savedUrl = saveBackendUrl(result.server_url);
        logFez('Refreshed backend URL on app startup', { savedUrl });
      } catch (error) {
        if (!cancelled) {
          logFez('Failed to refresh backend URL on startup', error.message);
        }
      }
    };

    refreshBackendUrl();

    return () => {
      cancelled = true;
    };
  }, [state.isAuthenticated, state.token]);

  const login = (token, userid) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_ID_KEY, String(userid));
    dispatch({ type: 'LOGIN', payload: { token, userid } });
  };

  const logout = () => {
    const theme = localStorage.getItem('theme');
    const rememberMe = localStorage.getItem('nascloud_remember_me');
    const savedCode = localStorage.getItem(MAIN_ACCESS_CODE_KEY);
    const savedAccessPass = localStorage.getItem('cached_access_password');
    const savedUser = localStorage.getItem(MAIN_USERNAME_KEY);
    const savedPass = localStorage.getItem(MAIN_PASSWORD_KEY);
    const lastMode = localStorage.getItem('nascloud_last_login_mode');

    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_ID_KEY);
    localStorage.removeItem(MAIN_TOKEN_KEY);
    localStorage.removeItem(CLIENT_BACKEND_URL_KEY);

    // Invalidate structure caches
    const cacheKeys = ['structure_cache', 'home_folders_cache', 'folder_count_cache', 'storage_stats_cache'];
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && cacheKeys.some((prefix) => key.startsWith(prefix))) {
        localStorage.removeItem(key);
      }
    }

    if (theme) localStorage.setItem('theme', theme);
    if (rememberMe) localStorage.setItem('nascloud_remember_me', rememberMe);
    if (rememberMe !== 'false') {
      if (savedCode) localStorage.setItem(MAIN_ACCESS_CODE_KEY, savedCode);
      if (savedAccessPass) localStorage.setItem('cached_access_password', savedAccessPass);
      if (savedUser) localStorage.setItem(MAIN_USERNAME_KEY, savedUser);
      if (savedPass) localStorage.setItem(MAIN_PASSWORD_KEY, savedPass);
      if (lastMode) localStorage.setItem('nascloud_last_login_mode', lastMode);
    }

    dispatch({ type: 'LOGOUT' });
  };

  const updateAuth = (payload) => {
    dispatch({ type: 'UPDATE_AUTH', payload });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
