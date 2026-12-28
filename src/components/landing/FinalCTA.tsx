'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { dataStore } from '@/lib/data-store';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { Reveal } from './Reveal';

export const FinalCTA: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [accountLoading, setAccountLoading] = useState(false);
  const [projectLoading, setProjectLoading] = useState(false);

  const handleExploreDemo = async () => {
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
        router.push('/dashboard');
      }
    } catch {
      router.push('/dashboard');
    } finally {
      setProjectLoading(false);
    }
  };

  return (
    <section className="bg-[#12141A] text-white py-16 sm:py-20 border-b border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <div className="space-y-5">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Try VaryTrail on a sample project and tell us what you think.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              No signup needed. Explore how extra site requests are recorded, priced from your agreement, and signed off before work begins.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleExploreDemo}
                disabled={accountLoading || projectLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-sm transition-colors"
              >
                {accountLoading ? 'Opening Live Demo...' : 'Explore Live Demo'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleLoadDemoProject}
                disabled={accountLoading || projectLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 disabled:opacity-60 text-white border border-white/20 font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-colors"
              >
                <Sparkles className="w-4 h-4 text-brand-400" aria-hidden="true" />
                {projectLoading ? 'Loading Demo Project...' : 'Load Sample Project (Dubai Villa)'}
              </button>

              <a
                href="mailto:feedback@varytrail.in?subject=VaryTrail%20Contractor%20Feedback"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-slate-200 hover:text-white border border-white/15 hover:border-white/30 font-medium text-sm px-5 py-3.5 rounded-xl transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-brand-400" aria-hidden="true" />
                Share Feedback
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
