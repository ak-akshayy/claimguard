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
    <section className="relative bg-navy-900 text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-brand-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
              <span>Scope-change protection for Indian contractors</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Extra work shouldn&apos;t become{' '}
              <span className="text-brand-400">unpaid work.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Record every change. Compare it with the original agreement. Know its cost. Get approval before you build.
            </p>

            <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
              When a homeowner or site engineer asks for extra work on WhatsApp or on site, VaryTrail helps you price it from your contract rates and collect clear client sign-off—without needing legal jargon.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleExploreDemo}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 transition-colors"
              >
                {loading ? 'Opening Live Demo...' : 'Explore Live Demo'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#problem"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white border border-white/20 hover:border-white/40 px-4 py-3.5 rounded-xl transition-colors"
              >
                See the Problem
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Realistic Sharma Residence 2BHK Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-navy-950 border border-white/15 overflow-hidden shadow-xl">
              <div className="relative h-44 sm:h-52 w-full">
                <Image
                  src="/images/hero-renovation.jpg"
                  alt="Sharma Residence 2BHK renovation site"
                  fill
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/45 to-transparent" />
                <div className="absolute top-3.5 right-3.5">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-navy-950/85 text-brand-300 border border-brand-500/30">
                    Illustrative sample data
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                    Sharma Residence • 2BHK Renovation, Delhi
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Drawing Room: 6 Additional Electrical Spotlights
                  </p>
                </div>
              </div>

              {/* Clean 4-metric breakdown matching Sharma Residence */}
              <div className="p-4 sm:p-5 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">Original BOQ</span>
                    <p className="font-display text-sm sm:text-base font-bold text-white mt-0.5">12 points</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">New Request</span>
                    <p className="font-display text-sm sm:text-base font-bold text-brand-400 mt-0.5">+6 points</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">BOQ Rate</span>
                    <p className="font-display text-sm sm:text-base font-bold text-white mt-0.5">₹850 / pt</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">Proposed Extra</span>
                    <p className="font-display text-sm sm:text-base font-bold text-emerald-400 mt-0.5">₹5,100</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-white/10">
                  <span>Formula: 6 × ₹850 = ₹5,100 (Contract rate)</span>
                  <span className="text-amber-300 font-semibold">Status: Awaiting client sign-off</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
