import React, { useEffect, useState } from 'react';
import { Cpu, Download, HardDrive, Sparkles } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { useStudioStore } from '../../stores/studioStore';
import { detectBrowserCapabilities, type BrowserCapabilities } from '../../utils/browserCapabilities';
import { RecentProjects } from './RecentProjects';
import { CreditBalance } from '../subscription/CreditBalance';
import { Button } from '../common/Button';

export const Dashboard: React.FC = () => {
  const [capabilities, setCapabilities] = useState<BrowserCapabilities | null>(null);

  const projects = useStudioStore((s) => s.projects);
  const deferredInstallPrompt = useAppStore((s) => s.deferredInstallPrompt);
  const isAppInstalled = useAppStore((s) => s.isAppInstalled);
  const triggerInstallPrompt = useAppStore((s) => s.triggerInstallPrompt);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);

  useEffect(() => {
    detectBrowserCapabilities().then(setCapabilities);
  }, []);

  return (
    <div className="app-container">
      {/* Top Hero / Hardware Readiness Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <span className="badge badge-free" style={{ marginBottom: '0.5rem' }}>
            <Cpu size={12} />{' '}
            {capabilities?.hasWebGPU
              ? 'WebGPU Hardware Acceleration Ready'
              : 'WASM Offline Engine Ready'}
          </span>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
            Creator Workspace & Offline Studio
          </h1>
          <p style={{ fontSize: '0.9rem' }}>
            Generate scripts, neural voiceovers, and MP4 exports directly on your device for $0,
            or switch to Pro Cloud for photorealistic AI video clips.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          {!isAppInstalled && deferredInstallPrompt && (
            <Button
              type="button"
              variant="secondary"
              leftIcon={<Download size={16} />}
              onClick={() => triggerInstallPrompt()}
            >
              Install Desktop App
            </Button>
          )}

          <Button
            type="button"
            variant="pro"
            leftIcon={<Sparkles size={16} />}
            onClick={() => setUpgradeModalOpen(true)}
          >
            Manage Pro Plan
          </Button>
        </div>
      </div>

      {/* Stats + Credit Balance Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div
            style={{
              padding: '0.75rem',
              borderRadius: '10px',
              backgroundColor: 'rgba(99, 102, 241, 0.15)',
              color: '#818cf8',
            }}
          >
            <HardDrive size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #94a3b8)' }}>
              Local Browser Projects
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{projects.length}</div>
          </div>
        </div>

        <CreditBalance />
      </div>

      {/* Saved Projects Grid */}
      <RecentProjects />
    </div>
  );
};
