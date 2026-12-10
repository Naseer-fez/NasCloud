import { useState, useEffect, useCallback } from 'react';

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {}
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyTheme(theme) {
  const finalTheme = theme === 'dark' ? 'dark' : 'light';
  try {
    localStorage.setItem('theme', finalTheme);
  } catch {}
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', finalTheme);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nascloud-theme-change', { detail: { theme: finalTheme } }));
  }
  return finalTheme;
}

export function toggleTheme() {
  const current = (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || getSavedTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  return applyTheme(next);
}

export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') || getSavedTheme();
    }
    return 'light';
  });

  useEffect(() => {
    // Sync with DOM on mount
    const initial = getSavedTheme();
    document.documentElement.setAttribute('data-theme', initial);
    setThemeState(initial);

    const handler = (e) => {
      setThemeState(e.detail?.theme || 'light');
    };
    window.addEventListener('nascloud-theme-change', handler);
    return () => window.removeEventListener('nascloud-theme-change', handler);
  }, []);

  const toggle = useCallback(() => {
    const next = toggleTheme();
    setThemeState(next);
    return next;
  }, []);

  const setExplicit = useCallback((newTheme) => {
    const updated = applyTheme(newTheme);
    setThemeState(updated);
  }, []);

  return { theme, toggleTheme: toggle, setTheme: setExplicit };
}
