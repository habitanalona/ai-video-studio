import React, { useState } from 'react';
import { LogIn, Mail, UserPlus } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../config/supabase.config';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { PricingPlans } from './PricingPlans';

export const UpgradeModal: React.FC = () => {
  const isOpen = useAppStore((s) => s.isUpgradeModalOpen);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);

  const { user, isAuthenticated, signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      if (authMode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setUpgradeModalOpen(false)}
      title={user?.isPro ? 'Pro Creator Membership' : 'Unlock Photorealistic Cloud Video'}
      subtitle="Keep using offline WebGPU AI for $0, or upgrade for fal.ai cloud video generation."
      maxWidth="660px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Account Sign-In / Sign-Up Box when not logged in */}
        {!isAuthenticated && isSupabaseConfigured() && (
          <form
            onSubmit={handleAuthSubmit}
            style={{
              padding: '1rem',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-primary, #0f172a)',
              border: '1px solid var(--border-color, #334155)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: '0.9rem' }}>
                {authMode === 'signin'
                  ? 'Sign in to sync Pro credits'
                  : 'Create a free account first'}
              </strong>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                style={{
                  background: 'transparent',
                  color: 'var(--accent-primary, #6366f1)',
                  fontSize: '0.8rem',
                  padding: 0,
                }}
              >
                {authMode === 'signin' ? 'Need an account? Sign up' : 'Already have an account?'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {formError && (
              <div style={{ color: '#f87171', fontSize: '0.8rem' }}>{formError}</div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={submitting}
                leftIcon={authMode === 'signin' ? <LogIn size={14} /> : <UserPlus size={14} />}
              >
                {authMode === 'signin' ? 'Sign In' : 'Create Account'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Mail size={14} />}
                onClick={() => signInWithGoogle()}
              >
                Continue with Google
              </Button>
            </div>
          </form>
        )}

        <PricingPlans
          onSelectFree={() => setUpgradeModalOpen(false)}
          onRequireSignIn={() => setFormError('Please sign in or create an account above first.')}
        />
      </div>
    </Modal>
  );
};
