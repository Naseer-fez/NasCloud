import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import UploadPanel from '../components/UploadPanel/UploadPanel';
import styles from './AppLayout.module.css';

export default function AppLayout({ isDemo: isDemoProp = false }) {
  const location = useLocation();
  const isDemo = Boolean(isDemoProp || location.pathname.startsWith('/demo'));

  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth <= 768);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarCollapsed(true);
  }, []);

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(true);
      } else {
        setSidebarCollapsed(false);
      }
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return (
    <div className={styles.layout}>
      {isMobile && !sidebarCollapsed && (
        <div className={styles.overlay} onClick={closeSidebar}></div>
      )}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={handleToggleSidebar}
        isMobile={isMobile}
        onClose={closeSidebar}
        isDemo={isDemo}
      />
      <main className={styles.main}>
        {isDemo && (
          <div style={{
            background: 'var(--sticky-yellow)',
            borderBottom: '2px dashed var(--border-visible)',
            padding: '8px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-heading)',
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'var(--sticky-text, #1f2937)',
            zIndex: 30,
            boxShadow: '0 2px 0px rgba(0, 0, 0, 0.1)'
          }}>
            <span>🎨 See Demo (Interactive Sample Files) — Private Cloud Drive</span>
            <a 
              href="/home" 
              style={{
                textDecoration: 'none',
                background: 'var(--bg-elevated)',
                border: '1.5px solid var(--border-visible)',
                padding: '2px 14px',
                borderRadius: 'var(--radius-sketch-btn)',
                boxShadow: '1.5px 1.5px 0px var(--border-visible)',
                color: 'var(--text-primary)',
                fontSize: '1.1rem',
                fontFamily: 'var(--font-heading)',
                fontWeight: 700
              }}
            >
              Exit Demo ✕
            </a>
          </div>
        )}
        <div className={styles.content}>
          <div key={location.pathname} className={styles.contentAnimated}>
            <Outlet context={{ handleToggleSidebar, isMobile, isDemo }} />
          </div>
        </div>
      </main>
      <UploadPanel isDemo={isDemo} />
    </div>
  );
}
