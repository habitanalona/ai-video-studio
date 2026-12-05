import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';

export const NotificationContainer: React.FC = () => {
  const notifications = useAppStore((s) => s.notifications);
  const removeNotification = useAppStore((s) => s.removeNotification);

  if (notifications.length === 0) return null;

  const getIcon = (type: 'info' | 'success' | 'warning' | 'error') => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0 }} />;
      case 'warning':
        return <AlertTriangle size={18} style={{ color: '#fbbf24', flexShrink: 0 }} />;
      case 'error':
        return <AlertCircle size={18} style={{ color: '#f87171', flexShrink: 0 }} />;
      case 'info':
      default:
        return <Info size={18} style={{ color: '#60a5fa', flexShrink: 0 }} />;
    }
  };

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '1.25rem',
        right: '1.25rem',
        zIndex: 1100,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.625rem',
        maxWidth: '360px',
        width: 'calc(100vw - 2.5rem)',
      }}
    >
      {notifications.map((item) => (
        <div
          key={item.id}
          className="card"
          style={{
            padding: '0.875rem 1rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            borderLeft: `4px solid ${
              item.type === 'success'
                ? '#10b981'
                : item.type === 'warning'
                ? '#f59e0b'
                : item.type === 'error'
                ? '#ef4444'
                : '#3b82f6'
            }`,
          }}
        >
          {getIcon(item.type)}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>{item.title}</div>
            {item.message && (
              <p style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>{item.message}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => removeNotification(item.id)}
            style={{
              background: 'transparent',
              padding: '0.2rem',
              color: 'var(--text-secondary, #94a3b8)',
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
};
