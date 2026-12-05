export type SubscriptionTier = 'free' | 'pro';

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'inactive';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  tier: SubscriptionTier;
  isPro: boolean;
  credits: number;
  monthlyCreditAllowance: number;
  subscriptionStatus: SubscriptionStatus;
  subscriptionProvider: 'lemon_squeezy' | 'paddle' | null;
  currentPeriodEnd: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number; // Negative for usage, positive for top-up/reset
  action: 'pro_video_generation' | 'pro_image_generation' | 'monthly_reset' | 'bonus';
  modelUsed?: string;
  createdAt: string;
}

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
