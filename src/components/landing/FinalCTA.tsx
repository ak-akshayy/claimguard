'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { dataStore } from '@/lib/data-store';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { Reveal } from './Reveal';

export const FinalCTA: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [accountLoading, setAccountLoading] = useState(false);
  const [projectLoading, setProjectLoading] = useState(false);

  const handleTryDemoAccount = async () => {
    try {
      setAccountLoading(true);
      const res = await demoLoginAction();
      if (res.success) {
        quickDemoLogin();
        router.push('/dashboard');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch {
      router.push('/login');
    } finally {
      setAccountLoading(false);
    }
  };

  const handleLoadDemoProject = async () => {
    try {
      setProjectLoading(true);
      await dataStore.loadDemoProject();
      const res = await demoLoginAction();
      if (res.success) {
        quickDemoLogin();
        router.push('/dashboard');
        router.refresh();
      } else {
        router.push('/projects/demo-proj-2bhk-delhi');
      }
    } catch {
      router.push('/dashboard');
    } finally {
      setProjectLoading(false);
    }
  };

  return (
    <section className="bg-navy-900 text-white py-16 sm:py-24 border-b border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <div className="space-y-6">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              See it with a demo project.
            </h2>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleTryDemoAccount}
                disabled={accountLoading || projectLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-lg shadow-brand-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 transition-all"
              >
                {accountLoading ? 'Opening Demo Account...' : 'Try Demo Account'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* ONLY occurrence of "Load Demo Project" on the landing page */}
              <button
                type="button"
                onClick={handleLoadDemoProject}
                disabled={accountLoading || projectLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 disabled:opacity-60 text-white border border-white/20 font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 transition-all"
              >
                <Sparkles className="w-4 h-4 text-brand-400" aria-hidden="true" />
                {projectLoading ? 'Loading Demo Project...' : 'Load Demo Project (Sharma 2BHK)'}
              </button>
            </div>

            <p className="text-xs text-slate-400">
              No signup needed for the demo.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
