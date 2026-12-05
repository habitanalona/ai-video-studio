import React from 'react';
import { Loader2 } from 'lucide-react';

export interface LoaderProps {
  label?: string;
  progress?: number; // Optional 0-100 progress bar
  sublabel?: string;
  size?: number;
}

export const Loader: React.FC<LoaderProps> = ({
  label = 'Loading...',
  progress,
  sublabel,
  size = 22,
}) => {
  const clampedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : undefined;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        padding: '0.875rem',
        backgroundColor: 'var(--bg-primary, #0f172a)',
        border: '1px solid var(--border-color, #334155)',
        borderRadius: 'var(--radius-md, 8px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <Loader2
          size={size}
          className="animate-spin"
          style={{ color: 'var(--accent-primary, #6366f1)', flexShrink: 0 }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{label}</div>
          {sublabel && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #94a3b8)' }}>
              {sublabel}
            </div>
          )}
        </div>
        {typeof clampedProgress === 'number' && (
          <span
            style={{
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--accent-primary, #6366f1)',
            }}
          >
            {clampedProgress}%
          </span>
        )}
      </div>

      {typeof clampedProgress === 'number' && (
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
    </div>
  );
};
