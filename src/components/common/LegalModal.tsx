import React from 'react';
import { Modal } from './Modal';

export type LegalDocumentType = 'terms' | 'privacy' | 'refund' | null;

export interface LegalModalProps {
  activeDoc: LegalDocumentType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ activeDoc, onClose }) => {
  if (!activeDoc) return null;

  const titles: Record<Exclude<LegalDocumentType, null>, string> = {
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    refund: 'Refund Policy',
  };

  return (
    <Modal
      isOpen={Boolean(activeDoc)}
      onClose={onClose}
      title={titles[activeDoc]}
      subtitle="Effective Date: December 2026 • AI Video Studio"
      maxWidth="680px"
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          fontSize: '0.88rem',
          lineHeight: 1.65,
          color: 'var(--text-secondary, #94a3b8)',
        }}
      >
        {activeDoc === 'terms' && (
          <>
            <p>
              Welcome to <strong style={{ color: '#f8fafc' }}>AI Video Studio</strong>{' '}
              (accessible at <code>ai-video-studio.habitanalona.workers.dev</code>). By
              accessing or using our web application, you agree to be bound by these Terms of
              Service.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>1. Service Description</h4>
            <p>
              AI Video Studio provides browser-based video creation tools, including a{' '}
              <strong style={{ color: '#f8fafc' }}>Free Tier</strong> (AI script generation,
              voice synthesis, and local MP4 rendering) and an optional{' '}
              <strong style={{ color: '#f8fafc' }}>Pro Cloud Subscription</strong> ($14.99/month
              for 300 monthly cloud generation credits).
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              2. Billing &amp; Merchant of Record
            </h4>
            <p>
              Our order process is conducted by our online reseller{' '}
              <strong style={{ color: '#f8fafc' }}>Paddle.com</strong>. Paddle.com is the
              Merchant of Record for all Pro orders, handles customer billing inquiries, and
              processes applicable sales taxes. Subscriptions renew monthly unless canceled
              prior to the renewal date.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              3. Acceptable Use &amp; Content Ownership
            </h4>
            <p>
              You retain ownership of the videos and scripts you create using AI Video Studio.
              You agree not to use the service to generate illegal, infringing, harmful, or
              deceptive content.
            </p>
          </>
        )}

        {activeDoc === 'privacy' && (
          <>
            <p>
              <strong style={{ color: '#f8fafc' }}>AI Video Studio</strong> respects your
              privacy. This Privacy Policy explains what data we collect and how we protect it.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>1. Local-First Storage</h4>
            <p>
              Video projects, timeline edits, and exported MP4 files created on the Free Tier
              are processed and stored locally in your browser. We do not upload your local
              project files to our servers unless you explicitly use Pro Cloud features.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              2. Account &amp; Payment Data
            </h4>
            <p>
              When you create an account or upgrade to Pro, we store your email address,
              subscription status, and credit balance via Supabase to authenticate your access.
              Payment card details are processed securely by{' '}
              <strong style={{ color: '#f8fafc' }}>Paddle.com</strong> and are never stored on
              our servers.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>3. Data Deletion</h4>
            <p>
              You may delete your local projects anytime by clearing your browser storage, or
              contact our support team to request deletion of your cloud account and credit
              records.
            </p>
          </>
        )}

        {activeDoc === 'refund' && (
          <>
            <p>
              We want you to be completely satisfied with{' '}
              <strong style={{ color: '#f8fafc' }}>AI Video Studio Pro</strong>. Because our
              Free Tier allows you to test script writing, voiceovers, and MP4 exports at $0
              cost before subscribing, please review our refund guidelines below.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              1. 14-Day Refund Eligibility
            </h4>
            <p>
              If you subscribe to the Pro Plan ($14.99/month) and are unsatisfied, you may
              request a full refund within <strong style={{ color: '#f8fafc' }}>14 days</strong>{' '}
              of your initial purchase, provided fewer than 30 Pro cloud credits (10% of your
              monthly allowance) have been consumed.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              2. Subscription Cancellations
            </h4>
            <p>
              You may cancel your Pro subscription at any time. Upon cancellation, you will
              retain access to your remaining Pro credits until the end of your current 30-day
              billing cycle, and you will not be billed again.
            </p>

            <h4 style={{ color: '#f8fafc', fontSize: '0.98rem' }}>
              3. How to Request a Refund
            </h4>
            <p>
              To request a refund or billing assistance, reply to your Paddle receipt email or
              contact Paddle Buyer Support directly at{' '}
              <strong style={{ color: '#f8fafc' }}>paddle.net</strong> with your order number.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
};
