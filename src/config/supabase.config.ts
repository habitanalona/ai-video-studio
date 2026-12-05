export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  edgeFunctions: {
    generateVideo: 'generate-video',
    generateImage: 'generate-image',
    generateVoice: 'generate-voice',
  },
  tables: {
    profiles: 'profiles',
    projects: 'projects',
    creditTransactions: 'credit_transactions',
  },
  rpc: {
    deductUserCredits: 'deduct_user_credits',
  },
} as const;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_CONFIG.url &&
      SUPABASE_CONFIG.anonKey &&
      SUPABASE_CONFIG.url.startsWith('http')
  );
}
