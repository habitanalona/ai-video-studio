import React, { useEffect } from 'react';
import { Check, Cpu, ExternalLink, Sparkles } from 'lucide-react';
import { PRICING_PLANS } from '../../config/app.config';
import { useUserStore } from '../../stores/userStore';
import { Button } from '../common/Button';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Paddle?: any;
  }
}

const PADDLE_PRICE_ID = 'pri_01m94srazf34t62ab29a2pfk47';
const PADDLE_CLIENT_TOKEN = import.meta.env.VITE_PADDLE_CLIENT_TOKEN || '';

export interface PricingPlansProps {
  onSelectFree?: () => void;
  onRequireSignIn?: () => void;
}

export const PricingPlans: React.FC<PricingPlansProps> = ({
  onSelectFree,
  onRequireSignIn,
}) => {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (window.Paddle && PADDLE_CLIENT_TOKEN) {
      if (PADDLE_CLIENT_TOKEN.startsWith('test_')) {
        window.Paddle.Environment.set('sandbox');
      }
      window.Paddle.Initialize({
        token: PADDLE_CLIENT_TOKEN,
      });
    }
  }, []);

  const handleCheckout = () => {
    if (!isAuthenticated || !user) {
      onRequireSignIn?.();
      return;
    }

    if (!window.Paddle || !PADDLE_CLIENT_TOKEN) {
      alert(
        'Paddle is not configured yet. Add VITE_PADDLE_CLIENT_TOKEN in your Cloudflare build variables and redeploy.'
      );
      return;
    }

    window.Paddle.Checkout.open({
      items: [{ priceId: PADDLE_PRICE_ID, quantity: 1 }],
      customer: { email: user.email },
      customData: { user_id: user.id },
    });
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '1rem',
      }}
    >
      {/* Free Tier */}
      <div
        style={{
          padding: '1.25rem',
          borderRadius: '10px',
          backgroundColor: 'var(--bg-primary, #0f172a)',
          border: '1px solid var(--border-color, #334155)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.875rem',
        }}
      >
        <div>
          <span className="badge badge-free">
            <Cpu size={12} /> Always Free
          </span>
          <h4 style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>
            {PRICING_PLANS.free.name}
          </h4>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.25rem' }}>
            $0 <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>/ month</span>
          </div>
        </div>

        <ul
          style={{
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            fontSize: '0.82rem',
            color: 'var(--text-secondary, #94a3b8)',
            flex: 1,
          }}
        >
          {PRICING_PLANS.free.features.map((feat) => (
            <li key={feat} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
              <Check size={15} style={{ color: '#34d399', flexShrink: 0, marginTop: '2px' }} />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <Button type="button" variant="secondary" onClick={onSelectFree}>
          Continue Free
        </Button>
      </div>

      {/* Pro Cloud Tier */}
      <div
        style={{
          padding: '1.25rem',
          borderRadius: '10px',
          backgroundColor: 'var(--bg-primary, #0f172a)',
          border: '2px solid #f59e0b',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.875rem',
        }}
      >
        <div>
          <span className="badge badge-pro">
            <Sparkles size={12} /> Realistic Cloud Video
          </span>
          <h4 style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>
            {PRICING_PLANS.pro.name}
          </h4>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.25rem' }}>
            ${PRICING_PLANS.pro.priceMonthlyUSD}{' '}
            <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>/ month</span>
          </div>
        </div>

        <ul
          style={{
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            fontSize: '0.82rem',
            color: 'var(--text-secondary, #94a3b8)',
            flex: 1,
          }}
        >
          {PRICING_PLANS.pro.features.map((feat) => (
            <li key={feat} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
              <Check size={15} style={{ color: '#fbbf24', flexShrink: 0, marginTop: '2px' }} />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {user?.isPro ? (
          <Button type="button" variant="secondary" disabled>
            Active Pro Member ({user.credits} Credits)
          </Button>
        ) : (
          <Button
            type="button"
            variant="pro"
            rightIcon={<ExternalLink size={15} />}
            onClick={handleCheckout}
          >
            {isAuthenticated ? 'Subscribe to Pro ($14.99/mo)' : 'Sign In to Subscribe'}
          </Button>
        )}
      </div>
    </div>
  );
};
