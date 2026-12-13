'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isLiveSupabaseConfigured } from '@/lib/supabase/client';
import { DEMO_CONTRACTOR } from '@/lib/demo-data';
import { dataStore } from '@/lib/data-store';
import { getSessionProfileAction } from '@/app/actions/auth-actions';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  phone: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<{ error?: string }>;
  signUp: (email: string, pass: string, meta: { full_name: string; business_name: string; phone: string }) => Promise<{ error?: string }>;
  quickDemoLogin: () => void;
  setSessionUser: (profile: UserProfile) => void;
  signOut: () => Promise<void>;
  isLiveSupabase: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => ({}),
  signUp: async () => ({}),
  quickDemoLogin: () => {},
  setSessionUser: () => {},
  signOut: async () => {},
  isLiveSupabase: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isLive = isLiveSupabaseConfigured();

  useEffect(() => {
    async function initAuth() {
      if (isLive) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await dataStore.getCurrentProfile();
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            full_name: profile.full_name || session.user.user_metadata?.full_name || 'Contractor',
            business_name: profile.business_name || session.user.user_metadata?.business_name || 'Construction Services',
            phone: profile.phone || session.user.user_metadata?.phone || '',
          });
        }
      } else {
        // Local mode: sync from server signed cookie if present, else localStorage
        const serverProfile = await getSessionProfileAction().catch(() => null);
        if (serverProfile) {
          const syncedUser: UserProfile = {
            id: serverProfile.id,
            email: serverProfile.email || '',
            full_name: serverProfile.full_name,
            business_name: serverProfile.business_name || '',
            phone: serverProfile.phone || '',
          };
          setUser(syncedUser);
          if (typeof window !== 'undefined') {
            localStorage.setItem('claimguard_auth_user', JSON.stringify(syncedUser));
          }
        } else {
          const stored = typeof window !== 'undefined' ? localStorage.getItem('claimguard_auth_user') : null;
          if (stored) {
            try {
              setUser(JSON.parse(stored));
            } catch {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        }
      }
      setLoading(false);
    }

    initAuth();

    if (isLive) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          const profile = await dataStore.getCurrentProfile();
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            full_name: profile.full_name || 'Contractor',
            business_name: profile.business_name || 'Construction Services',
            phone: profile.phone || '',
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => listener.subscription.unsubscribe();
    }
  }, [isLive]);

  const signIn = async (email: string, pass: string) => {
    if (isLive) {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) return { error: error.message };
      return {};
    }

    // Local / demo auth
    const localUser: UserProfile = {
      id: 'contractor_' + Math.random().toString(36).substring(2, 8),
      email,
      full_name: email.split('@')[0],
      business_name: `${email.split('@')[0]} Enterprises`,
      phone: '+91 98000 00000',
    };
    setUser(localUser);
    localStorage.setItem('claimguard_auth_user', JSON.stringify(localUser));
    return {};
  };

  const signUp = async (
    email: string,
    pass: string,
    meta: { full_name: string; business_name: string; phone: string }
  ) => {
    if (isLive) {
      const { error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: {
            full_name: meta.full_name,
            business_name: meta.business_name,
            phone: meta.phone,
          },
        },
      });
      if (error) return { error: error.message };
      return {};
    }

    const localUser: UserProfile = {
      id: 'contractor_' + Math.random().toString(36).substring(2, 8),
      email,
      full_name: meta.full_name,
      business_name: meta.business_name,
      phone: meta.phone,
    };
    setUser(localUser);
    localStorage.setItem('claimguard_auth_user', JSON.stringify(localUser));
    return {};
  };

  const setSessionUser = (profile: UserProfile) => {
    setUser(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem('claimguard_auth_user', JSON.stringify(profile));
    }
  };

  const quickDemoLogin = () => {
    const demoUser: UserProfile = {
      id: DEMO_CONTRACTOR.id,
      email: DEMO_CONTRACTOR.email,
      full_name: DEMO_CONTRACTOR.full_name,
      business_name: DEMO_CONTRACTOR.business_name,
      phone: DEMO_CONTRACTOR.phone,
    };
    setUser(demoUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('claimguard_auth_user', JSON.stringify(demoUser));
    }
  };

  const signOut = async () => {
    if (isLive) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('claimguard_auth_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        quickDemoLogin,
        setSessionUser,
        signOut,
        isLiveSupabase: isLive,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
