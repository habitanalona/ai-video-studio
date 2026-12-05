import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../stores/appStore';
import { Button } from '../common/Button';

export const CreditBalance: React.FC = () => {
  const { user, isAuthenticated, refreshCredits } = useAuth();
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
        <div
          style={{
            padding: '0.75rem',
            borderRadius: '10px',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            color: '#fbbf24',
          }}
        >
          <Sparkles size={22} />
        </div>

        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #94a3b8)' }}>
            {user?.isPro ? 'Pro Cloud Video Credits' : 'Current Tier: Free Offline'}
          </div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            {user?.isPro ? `${user.credits} Credits` : 'Unlimited $0 Local'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isAuthenticated && (
          <button
            type="button"
            title="Refresh credit balance"
            aria-label="Refresh credit balance"
            className="btn-secondary"
            style={{ padding: '0.45rem' }}
            onClick={() => refreshCredits()}
          >
            <RefreshCw size={15} />
          </button>
        )}

        {!user?.isPro && (
          <Button
            type="button"
            variant="pro"
            size="sm"
            onClick={() => setUpgradeModalOpen(true)}
          >
            Upgrade
          </Button>
        )}
      </div>
    </div>
  );
};
