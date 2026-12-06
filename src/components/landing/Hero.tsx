'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowRight, ShieldCheck, Clock, CheckCircle2, Receipt, TrendingUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';

export const Hero: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleTryDemoAccount = async () => {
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
    <section className="relative overflow-hidden bg-navy-900 text-white border-b border-white/10">
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(249,115,22,0.14),_transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-brand-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
              <span>Variation protection for contractors</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.1] text-white">
              Turn every change into{' '}
              <span className="text-brand-400">approved income.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Verbal ya WhatsApp pe aaye extra kaam ko priced, client-approved aur evidence-backed claim banao.
            </p>

            {/* Primary CTA + Secondary Text Link */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={handleTryDemoAccount}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-lg shadow-brand-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 transition-all active:scale-[0.98]"
              >
                {loading ? 'Opening Demo Account...' : 'Try Demo Account'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#problem"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded px-1 py-1 transition-colors"
              >
                See the problem
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Stylised Dashboard Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-navy-950/90 border border-white/15 p-5 sm:p-6 shadow-2xl space-y-5">
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    2BHK Renovation, Delhi
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    Sharma Residence • Variation Summary
                  </p>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30 shrink-0">
                  Demo data
                </span>
              </div>

              {/* 4 Metric Tiles matching existing demo numbers */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 mb-1.5">
                    <span className="text-[11px] font-medium">Total Variation Claims</span>
                    <TrendingUp className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    ₹5,100
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 mb-1.5">
                    <span className="text-[11px] font-medium">Approved</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-emerald-400 tracking-tight">
                    ₹0
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 mb-1.5">
                    <span className="text-[11px] font-medium">Awaiting Sign-off</span>
                    <Clock className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-brand-400 tracking-tight">
                    ₹5,100
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 mb-1.5">
                    <span className="text-[11px] font-medium">Unbilled</span>
                    <Receipt className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    ₹5,100
                  </p>
                </div>
              </div>

              {/* Sample Line Item Preview */}
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    6 Extra Spotlights — Drawing Room
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    6 points @ ₹850/point • Client approval link active
                  </p>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                  Pending
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
