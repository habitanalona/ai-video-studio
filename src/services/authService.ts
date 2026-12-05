import { getSupabaseClient } from './supabaseClient';
import { SUPABASE_CONFIG } from '../config/supabase.config';
import type { SubscriptionStatus, UserProfile } from '../types/user.types';
import type { Database } from '../types/supabase.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

function mapProfileRowToUser(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    tier: row.is_pro ? 'pro' : 'free',
    isPro: row.is_pro,
    credits: row.credits,
    monthlyCreditAllowance: row.monthly_credit_allowance,
    subscriptionStatus: (row.subscription_status as SubscriptionStatus) || 'inactive',
    subscriptionProvider:
      row.subscription_provider === 'lemon_squeezy' || row.subscription_provider === 'paddle'
        ? row.subscription_provider
        : null,
    currentPeriodEnd: row.current_period_end,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const authService = {
  async signInWithEmail(email: string, password: string): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Cloud authentication is not configured.');

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  },

  async signUpWithEmail(email: string, password: string, fullName?: string): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Cloud authentication is not configured.');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName ?? '' },
      },
    });
    if (error) throw new Error(error.message);
  },

  async signInWithGoogle(): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Cloud authentication is not configured.');

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw new Error(error.message);
  },

  async signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async fetchCurrentUserProfile(): Promise<UserProfile | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return null;

    const { data, error } = await supabase
      .from(SUPABASE_CONFIG.tables.profiles)
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (error || !data) {
      // Fallback profile object if trigger hasn't populated row yet
      return {
        id: session.user.id,
        email: session.user.email ?? '',
        fullName: session.user.user_metadata?.full_name ?? null,
        avatarUrl: session.user.user_metadata?.avatar_url ?? null,
        tier: 'free',
        isPro: false,
        credits: 0,
        monthlyCreditAllowance: 0,
        subscriptionStatus: 'inactive',
        subscriptionProvider: null,
        currentPeriodEnd: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    return mapProfileRowToUser(data);
  },
};
