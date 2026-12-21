'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(249,115,22,0.12),_transparent_55%)]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-brand-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
              <span>Variation protection for contractors</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Turn every change into{' '}
              <span className="text-brand-400">approved income.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-lg">
              Verbal ya WhatsApp pe aaye extra kaam ko priced, client-approved aur evidence-backed claim banao.
            </p>

            {/* Primary CTA + Secondary Text Link */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                onClick={handleTryDemoAccount}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-lg shadow-brand-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 transition-all"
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

          {/* Right: Minimalist Site Photo + Clean Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-navy-950/90 border border-white/15 overflow-hidden shadow-2xl">
              <div className="relative h-48 sm:h-56 w-full">
                <Image
                  src="/images/hero-renovation.jpg"
                  alt="Modern apartment renovation interior"
                  fill
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
                <div className="absolute top-3.5 right-3.5">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-navy-950/80 backdrop-blur-sm text-brand-300 border border-brand-500/30">
                    Demo data
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                    2BHK Renovation, Delhi
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Sharma Residence • 6 Extra Spotlights
                  </p>
                </div>
              </div>

              {/* Clean 4-metric strip */}
              <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <span className="text-[11px] text-slate-400 block">Total Variation Claims</span>
                  <p className="font-display text-lg font-extrabold text-white mt-0.5">₹5,100</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <span className="text-[11px] text-slate-400 block">Approved</span>
                  <p className="font-display text-lg font-extrabold text-emerald-400 mt-0.5">₹0</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <span className="text-[11px] text-slate-400 block">Awaiting Sign-off</span>
                  <p className="font-display text-lg font-extrabold text-brand-400 mt-0.5">₹5,100</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <span className="text-[11px] text-slate-400 block">Unbilled</span>
                  <p className="font-display text-lg font-extrabold text-white mt-0.5">₹5,100</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
