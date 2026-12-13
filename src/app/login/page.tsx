'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HardHat, Sparkles, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';
import { loginAction, demoLoginAction } from '@/app/actions/auth-actions';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseEnvMissing } from '@/lib/supabase/client';
import { dataStore } from '@/lib/data-store';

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
    <div className="max-w-md mx-auto my-6 sm:my-12 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 items-center justify-center mb-3 shadow-xs">
            <HardHat className="w-6 h-6 text-brand-600" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Contractor Sign In
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Sign in to manage projects, verify variations, and safeguard claims.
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contractor Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rajesh@apexrenovations.in"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 mt-2 shadow-sm"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <span className="relative bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            or instant evaluation
          </span>
        </div>

        <button
          onClick={handleDemoSignIn}
          disabled={demoLoading}
          type="button"
          className="w-full bg-brand-50 hover:bg-brand-100 disabled:opacity-60 text-brand-700 border border-brand-200 font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-brand-600" />
          {demoLoading ? 'Opening Demo...' : 'Continue as Demo Contractor'}
        </button>

        <p className="text-center text-xs text-slate-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign up now
          </Link>
        </p>

        {isLiveSupabase && (
          <div className="mt-4 pt-4 border-t border-slate-100 text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Connected to Live Supabase
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
