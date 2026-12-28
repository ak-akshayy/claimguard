'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowRight, FileSpreadsheet, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { Reveal } from './Reveal';

export const Hero: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleExploreDemo = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  return (
    <section className="bg-[#12141A] text-[#FAF8F5] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.08] text-white">
                Extra work? Know what&apos;s actually extra{' '}
                <span className="text-brand-400">before you build.</span>
              </h1>
            </Reveal>

            <Reveal delayMs={60}>
              <div className="space-y-3 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                <p>
                  Construction projects change. But when instructions, pricing and approvals remain scattered across conversations, additional work can become a payment dispute.
                </p>
                <p className="text-slate-200 font-medium">
                  VaryTrail connects every change to the original agreement, its financial impact and its approval record.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={100}>
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleExploreDemo}
                    disabled={loading}
                    className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#12141A] transition-colors"
                  >
                    {loading ? 'Opening Live Demo...' : 'Explore Live Demo'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href="#how"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white border border-white/20 hover:border-white/40 px-5 py-3.5 rounded-xl transition-colors"
                  >
                    See How It Works
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-xs font-medium tracking-wide text-slate-400">
                  AI-assisted analysis. Human-confirmed decisions.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right: Actual VaryTrail Application / Dashboard Preview */}
          <div className="lg:col-span-6">
            <Reveal delayMs={80}>
              <div className="rounded-2xl bg-[#FAF8F5] text-slate-900 border border-white/15 overflow-hidden shadow-2xl">
                {/* App Top Bar */}
                <div className="bg-[#1B1E26] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2 border-b border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold truncate">
                      Sharma Residence — 2BHK Renovation
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-brand-300 border border-brand-500/30 shrink-0">
                    Illustrative remeasurable BOQ data
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Original Agreement Row */}
                  <div className="rounded-xl bg-white border border-slate-200/90 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
                        Original Agreement (BOQ)
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">Remeasurable</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                        <span className="font-semibold text-slate-900 block">12 electrical points</span>
                        <span className="text-slate-500">Original rate: ₹850 per point</span>
                      </div>
                      <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                        <span className="font-semibold text-slate-900 block">False ceiling: 400 sq. ft.</span>
                        <span className="text-slate-500">Baseline scope recorded</span>
                      </div>
                    </div>
                  </div>

                  {/* New Client Request */}
                  <div className="rounded-xl bg-white border border-slate-200/90 p-3.5 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-brand-600" />
                      New Client Request
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      &ldquo;Add six additional spotlights.&rdquo;
                    </p>
                  </div>

                  {/* Structured Variation Calculation */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200/60">
                        <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                          Original qty
                        </span>
                        <strong className="text-sm font-bold text-slate-900">12</strong>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200/60">
                        <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                          Additional qty
                        </span>
                        <strong className="text-sm font-bold text-brand-700">+6</strong>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200/60">
                        <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                          Rate
                        </span>
                        <strong className="text-sm font-bold text-slate-900">₹850</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-500 block text-[11px]">Calculation</span>
                        <span className="font-mono font-bold text-slate-900">6 × ₹850 = ₹5,100</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[11px]">Proposed amount</span>
                        <span className="font-display text-lg font-extrabold text-slate-900">₹5,100</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                        <Clock className="w-3 h-3 text-amber-600" />
                        Status: Awaiting contractor review
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                        Human confirmation required
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
