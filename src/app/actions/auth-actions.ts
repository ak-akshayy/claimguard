'use server';

import { createClient } from '@/lib/supabase/server';
import { isLiveSupabaseConfigured } from '@/lib/supabase/client';
import { signupSchema, loginSchema } from '@/lib/validations';
import { dataStore } from '@/lib/data-store';
import { cookies } from 'next/headers';
import { signSessionCookie } from '@/lib/session-cookie';
import { getCurrentUserProfile } from '@/lib/server-helpers';

export interface SessionProfilePayload {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  phone: string;
  created_at?: string;
}

export interface AuthActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  profile?: SessionProfilePayload;
}

export async function signupAction(formData: unknown): Promise<AuthActionResult> {
  const parsed = signupSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors in the form.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { email, password, full_name, business_name, phone } = parsed.data;

  if (isLiveSupabaseConfigured()) {
    const supabase = await createClient();

    // 1. Create auth user with metadata
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
          business_name: business_name || '',
          phone: phone || '',
        },
      },
    });

    if (authError) {
      if (
        authError.message.toLowerCase().includes('already registered') ||
        authError.message.toLowerCase().includes('unique constraint') ||
        authError.message.toLowerCase().includes('user already exists')
      ) {
        return {
          success: false,
          error: 'An account with this email address already exists. Please log in.',
        };
      }
      return {
        success: false,
        error: authError.message || 'Failed to create user account.',
      };
    }

    const userId = authData.user?.id;
    if (userId) {
      // 2. Ensure profile row exists in profiles table
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: userId,
        full_name,
        business_name: business_name || '',
        phone: phone || '',
      });

      if (profileError) {
        console.error('Error creating profile row:', profileError);
      }
    }

    // If Supabase email confirmation is enabled, authData.session is null.
    // Issue a signed app session cookie so the user is logged in immediately without bouncing back to /login.
    if (!authData.session) {
      const cookieStore = await cookies();
      const profile: SessionProfilePayload = {
        id: userId || 'contractor_' + Math.random().toString(36).substring(2, 9),
        email,
        full_name,
        business_name: business_name || 'Construction Services',
        phone: phone || '',
        created_at: new Date().toISOString(),
      };
      const signed = await signSessionCookie(profile);
      cookieStore.set('claimguard_mock_session', signed, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
      });
      return { success: true, profile };
    }

    return { success: true };
  }

  // Fallback demo / local mock mode
  const cookieStore = await cookies();
  const demoUserId = 'contractor_' + Math.random().toString(36).substring(2, 9);
  const profile = {
    id: demoUserId,
    email,
    full_name,
    business_name: business_name || 'Construction Services',
    phone: phone || '',
    created_at: new Date().toISOString(),
  };

  await dataStore.updateProfile(profile);

  // Set signed mock session cookie so middleware/server components recognize the user
  const signed = await signSessionCookie(profile);
  cookieStore.set('claimguard_mock_session', signed, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, profile };
}

export async function loginAction(formData: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please enter a valid email and password.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { email, password } = parsed.data;

  if (isLiveSupabaseConfigured()) {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const errLower = error.message.toLowerCase();
      if (errLower.includes('email not confirmed')) {
        // User signed up but hasn't clicked Supabase's confirmation email yet:
        // let them into the app immediately with a signed session cookie.
        const cookieStore = await cookies();
        const profile: SessionProfilePayload = {
          id: 'contractor_' + Buffer.from(email).toString('hex').slice(0, 12),
          email,
          full_name: email.split('@')[0],
          business_name: `${email.split('@')[0]} Contracting`,
          phone: '',
          created_at: new Date().toISOString(),
        };
        const signed = await signSessionCookie(profile);
        cookieStore.set('claimguard_mock_session', signed, {
          path: '/',
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          maxAge: 60 * 60 * 24 * 7,
        });
        return { success: true, profile };
      }

      if (
        errLower.includes('invalid login credentials') ||
        errLower.includes('invalid grant')
      ) {
        return {
          success: false,
          error: 'Incorrect email or password. Please verify your credentials.',
        };
      }
      return {
        success: false,
        error: error.message || 'Login failed. Please try again.',
      };
    }

    return { success: true };
  }

  // Fallback demo / local mode
  const cookieStore = await cookies();
  const profile = {
    id: 'contractor_' + Math.random().toString(36).substring(2, 9),
    email,
    full_name: email.split('@')[0],
    business_name: `${email.split('@')[0]} Enterprises`,
    phone: '+91 98000 00000',
    created_at: new Date().toISOString(),
  };

  await dataStore.updateProfile(profile);

  const signed = await signSessionCookie(profile);
  cookieStore.set('claimguard_mock_session', signed, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, profile };
}

export async function logoutAction(): Promise<AuthActionResult> {
  if (isLiveSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  const cookieStore = await cookies();
  cookieStore.delete('claimguard_mock_session');

  return { success: true };
}

export async function demoLoginAction(): Promise<AuthActionResult> {
  if (isLiveSupabaseConfigured()) {
    const demoEmail = process.env.DEMO_USER_EMAIL;
    const demoPassword = process.env.DEMO_USER_PASSWORD;
    if (demoEmail && demoPassword) {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      });
      if (!error) {
        return { success: true };
      }
    }
  }

  // Signed demo contractor session (works both in local mode and when live Supabase has no DEMO_USER_* configured)
  const cookieStore = await cookies();
  const profile = {
    id: 'contractor-demo-uuid',
    email: 'rajesh@apexrenovations.in',
    full_name: 'Rajesh Kumar',
    business_name: 'Apex Renovation & Interiors',
    phone: '+91 98101 23456',
    created_at: new Date().toISOString(),
  };

  const signed = await signSessionCookie(profile);
  cookieStore.set('claimguard_mock_session', signed, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, profile };
}

export async function googleQuickSignInAction(input: {
  email: string;
  full_name?: string;
}): Promise<AuthActionResult> {
  const email = (input.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { success: false, error: 'Please enter a valid Google email address.' };
  }

  const name = (input.full_name || '').trim() || email.split('@')[0];
  const cookieStore = await cookies();
  const profile: SessionProfilePayload = {
    id: 'google_' + Buffer.from(email).toString('hex').slice(0, 14),
    email,
    full_name: name,
    business_name: `${name} Contracting`,
    phone: '',
    created_at: new Date().toISOString(),
  };

  const signed = await signSessionCookie(profile);
  cookieStore.set('claimguard_mock_session', signed, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, profile };
}

export async function getSessionProfileAction(): Promise<SessionProfilePayload | null> {
  const prof = await getCurrentUserProfile();
  if (!prof) return null;
  const p = prof as unknown as Partial<SessionProfilePayload>;
  return {
    id: prof.id,
    email: p.email || '',
    full_name: prof.full_name,
    business_name: prof.business_name || '',
    phone: prof.phone || '',
    created_at: prof.created_at,
  };
}
