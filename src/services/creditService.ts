import { getSupabaseClient } from './supabaseClient';
import { SUPABASE_CONFIG } from '../config/supabase.config';
import type { CreditTransaction } from '../types/user.types';
import type { Database } from '../types/supabase.types';

type ProfileBalanceRow = Pick<
  Database['public']['Tables']['profiles']['Row'],
  'is_pro' | 'credits'
>;
type CreditTransactionRow =
  Database['public']['Tables']['credit_transactions']['Row'];

export const creditService = {
  async getBalance(userId: string): Promise<{ isPro: boolean; credits: number }> {
    const supabase = getSupabaseClient();
    if (!supabase) return { isPro: false, credits: 0 };

    const { data, error } = await supabase
      .from(SUPABASE_CONFIG.tables.profiles)
      .select('is_pro, credits')
      .eq('id', userId)
      .single<ProfileBalanceRow>();

    if (error || !data) {
      return { isPro: false, credits: 0 };
    }

    return {
      isPro: data.is_pro,
      credits: data.credits,
    };
  },

  async getRecentTransactions(userId: string, limit = 15): Promise<CreditTransaction[]> {
    const supabase = getSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from(SUPABASE_CONFIG.tables.creditTransactions)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
      .returns<CreditTransactionRow[]>();

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      amount: row.amount,
      action: row.action as CreditTransaction['action'],
      modelUsed: row.model_used ?? undefined,
      createdAt: row.created_at,
    }));
  },
};
