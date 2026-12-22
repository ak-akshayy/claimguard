'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';
import { loginAction, demoLoginAction } from '@/app/actions/auth-actions';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseEnvMissing } from '@/lib/supabase/client';
import { dataStore } from '@/lib/data-store';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';

export default function LoginPage() {
  const router = useRouter();
  const { quickDemoLogin, setSessionUser, isLiveSupabase } = useAuth();
  const missingEnv = isSupabaseEnvMissing();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await loginAction({ email, password });
      if (!res.success) {
        setError(res.error || 'Failed to sign in.');
      } else {
        if (res.profile) {
          setSessionUser(res.profile);
          await dataStore.updateProfile(res.profile);
        }
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await demoLoginAction();
      if (res.success) {
        quickDemoLogin();
        router.push('/dashboard');
        router.refresh();
      } else {
        setError(res.error || 'Failed to sign in to demo account.');
      }
    } catch {
      setError('Failed to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-6 sm:my-12 px-2">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Minimalist Photo Panel */}
        <div className="hidden md:block md:col-span-5 relative bg-navy-900">
          <Image
            src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&auto=format&fit=crop&q=80"
            alt="Construction project site"
            fill
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-900/50 to-navy-900/30" />
          <div className="relative z-10 h-full p-7 flex flex-col justify-between text-white">
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={130}
              height={38}
              className="h-8 w-auto object-contain self-start"
            />
            <div className="space-y-2">
              <p className="text-lg font-bold leading-snug">
                Every Change. Clearly Tracked.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Keep BOQ baselines, client approvals, and site photos in one simple workspace.
              </p>
            </div>
          </div>
        </div>

        {/* Right Clean Form */}
        <div className="md:col-span-7 p-6 sm:p-10">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Access your projects and variation claims.
            </p>
          </div>

          {missingEnv && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Supabase environment variables are missing. Copy <code className="font-mono bg-amber-100 px-1 rounded">.env.example</code> to <code className="font-mono bg-amber-100 px-1 rounded">.env.local</code> and fill in the values.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            <GoogleSignInButton label="Continue with Google" onError={(msg) => setError(msg)} />

            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-[11px] font-medium text-slate-400">
                or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <span className="relative bg-white px-3 text-[11px] font-medium text-slate-400">
              or try without signup
            </span>
          </div>

          <button
            onClick={handleDemoSignIn}
            disabled={demoLoading}
            type="button"
            className="w-full bg-brand-50 hover:bg-brand-100 disabled:opacity-60 text-brand-700 border border-brand-200 font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-brand-600" />
            {demoLoading ? 'Opening Demo...' : 'Continue as Demo Contractor'}
          </button>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
            <span>
              New here?{' '}
              <Link href="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
                Create account
              </Link>
            </span>
            {isLiveSupabase && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live Database
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
