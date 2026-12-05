import { useCallback, useEffect } from 'react';
import { getSupabaseClient } from '../services/supabaseClient';
import { authService } from '../services/authService';
import { creditService } from '../services/creditService';
import { useUserStore } from '../stores/userStore';
import { useAppStore } from '../stores/appStore';

export function useAuth() {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const isLoading = useUserStore((s) => s.isLoading);
  const error = useUserStore((s) => s.error);
  const setUser = useUserStore((s) => s.setUser);
  const setLoading = useUserStore((s) => s.setLoading);
  const setError = useUserStore((s) => s.setError);
  const updateCredits = useUserStore((s) => s.updateCredits);
  const clearUser = useUserStore((s) => s.clearUser);

  const addNotification = useAppStore((s) => s.addNotification);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await authService.fetchCurrentUserProfile();
      setUser(profile);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load profile.';
      setError(message);
    }
  }, [setError, setUser]);

  const refreshCredits = useCallback(async () => {
    if (!user?.id) return;
    const balance = await creditService.getBalance(user.id);
    updateCredits(balance.credits);
  }, [updateCredits, user?.id]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    refreshProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        refreshProfile();
      } else {
        clearUser();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [clearUser, refreshProfile, setLoading]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        await authService.signInWithEmail(email, password);
        await refreshProfile();
        addNotification({ type: 'success', title: 'Signed In', message: `Welcome back, ${email}` });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign in failed.';
        setError(message);
        throw err;
      }
    },
    [addNotification, refreshProfile, setError, setLoading]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, fullName?: string) => {
      setLoading(true);
      try {
        await authService.signUpWithEmail(email, password, fullName);
        addNotification({
          type: 'info',
          title: 'Check Your Email',
          message: 'Confirm your email link to activate your account.',
        });
        setLoading(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign up failed.';
        setError(message);
        throw err;
      }
    },
    [addNotification, setError, setLoading]
  );

  const signInWithGoogle = useCallback(async () => {
    await authService.signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    clearUser();
    addNotification({ type: 'info', title: 'Signed Out' });
  }, [addNotification, clearUser]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    refreshProfile,
    refreshCredits,
  };
}
