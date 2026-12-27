import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  isConfigured: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function checkAdminStatus(userId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    // Primary check: SECURITY DEFINER RPC `public.is_admin()`
    const { data, error } = await supabase.rpc('is_admin');
    if (!error) {
      return Boolean(data);
    }
    // Fallback check against RLS-protected admin_users row for current user
    const { data: row, error: rowError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();
    if (rowError) return false;
    return Boolean(row?.user_id);
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const hydrateSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    setUser(nextSession?.user ?? null);
    if (nextSession?.user) {
      const adminOk = await checkAdminStatus(nextSession.user.id);
      setIsAdmin(adminOk);
    } else {
      setIsAdmin(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      void hydrateSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!active) return;
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }
        // Defer async RPC outside auth callback lock
        setTimeout(() => {
          if (active) {
            void hydrateSession(nextSession);
          }
        }, 0);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Please follow SUPABASE_SETUP.md to add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: error.message };
    }

    if (!data.user) {
      return { error: 'Authentication failed. Please try again.' };
    }

    const adminOk = await checkAdminStatus(data.user.id);
    if (!adminOk) {
      await supabase.auth.signOut();
      setIsAdmin(false);
      setUser(null);
      setSession(null);
      return {
        error:
          'This account is not authorized as an administrator. Ensure its user ID is added to public.admin_users in Supabase.',
      };
    }

    setSession(data.session);
    setUser(data.user);
    setIsAdmin(true);
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsAdmin(false);
    setIsPasswordRecovery(false);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Please configure your Free Plan project first.',
      };
    }
    const redirectTo = `${window.location.origin}/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    return { error: error ? error.message : null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (!error) {
      setIsPasswordRecovery(false);
    }
    return { error: error ? error.message : null };
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isAdmin,
      loading,
      isConfigured: isSupabaseConfigured,
      isPasswordRecovery,
      clearPasswordRecovery,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    }),
    [
      user,
      session,
      isAdmin,
      loading,
      isPasswordRecovery,
      clearPasswordRecovery,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
