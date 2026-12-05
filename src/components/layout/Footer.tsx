import React from 'react';
import { ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { APP_CONFIG } from '../../config/app.config';
import { useAppStore } from '../../stores/appStore';

export const Footer: React.FC = () => {
  const isOffline = useAppStore((s) => s.isOffline);
  const inferenceDevice = useAppStore((s) => s.inferenceDevice);

  return (
    <footer
      style={{
        padding: '0.6rem 1.25rem',
        backgroundColor: 'var(--bg-secondary, #1e293b)',
        borderTop: '1px solid var(--border-color, #334155)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontSize: '0.75rem',
        color: 'var(--text-secondary, #94a3b8)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldCheck size={14} style={{ color: '#34d399' }} />
        <span>
          {APP_CONFIG.name} v{APP_CONFIG.version} — Free tier runs 100% locally in your browser.
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span>
          AI Engine: <strong>{inferenceDevice ? inferenceDevice.toUpperCase() : 'Standby'}</strong>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          {isOffline ? (
            <>
              <WifiOff size={13} style={{ color: '#fbbf24' }} /> Offline Ready
            </>
          ) : (
            <>
              <Wifi size={13} style={{ color: '#34d399' }} /> Cloud Connected
            </>
          )}
        </span>
      </div>
    </footer>
  );
};
