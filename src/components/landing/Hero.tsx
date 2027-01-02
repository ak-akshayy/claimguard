'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Clock, Play } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { LANDING_ASSETS } from '@/lib/landing-assets';

export const Hero: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleTryDemo = async () => {
    try {
      setDemoLoading(true);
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
      setDemoLoading(false);
    }
  };

  return (
    <section className="relative min-h-[680px] lg:min-h-[760px] flex items-center bg-[#171717] text-white overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20">
      {/* Full-width cinematic construction photograph */}
      <Image
        src={LANDING_ASSETS.heroConstruction.src}
        alt={LANDING_ASSETS.heroConstruction.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center lg:object-[70%_center]"
      />

      {/* Directional dark charcoal overlay for crisp left-column readability & warm transition */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#171717]/95 via-[#171717]/75 to-[#171717]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#171717]/80 to-transparent"
      />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/85">
                SCOPE-CHANGE INTELLIGENCE
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.06] text-white">
              Extra Work?
              <br />
              <span className="text-[#F47A16]">Get It Approved</span> Before You Build.
            </h1>

            <p className="text-base sm:text-lg text-white/85 max-w-xl leading-relaxed font-medium">
              Track site changes. Know the cost. Get client approval before work begins.
            </p>

            {/* Primary, Secondary, and Scroll Actions */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={demoLoading}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] disabled:opacity-60 text-white font-bold text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 rounded-full shadow-lg shadow-[#F47A16]/25 transition-all"
              >
                {demoLoading ? 'Opening Demo...' : 'TRY DEMO ACCOUNT'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <Link
                href="/login"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/18 text-white border border-white/25 font-bold text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 rounded-full backdrop-blur-sm transition-colors"
              >
                SIGN IN
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href="#how"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/85 hover:text-white px-3 py-2 transition-colors"
              >
                <span className="w-7 h-7 rounded-full border border-white/30 flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current ml-0.5" aria-hidden="true" />
                </span>
                SEE HOW IT WORKS
              </a>
            </div>

            <p className="text-[11px] sm:text-xs text-white/65 tracking-wide">
              Working prototype • Illustrative sample data • Human-confirmed decisions
            </p>
          </div>

          {/* Right Floating 3D Variation Request Card */}
          <div className="lg:col-span-5 perspective-scene flex justify-center lg:justify-end">
            <div className="float-card-3d w-full max-w-md rounded-3xl bg-[#FAF5EE] text-[#171717] p-5 sm:p-6 shadow-2xl shadow-black/45 border border-white/60">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#EDE3D7]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F47A16]" />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#171717]">
                    SHARMA RESIDENCE — 2BHK
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE3D7] text-[#77736F]">
                  Illustrative
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <div className="relative w-24 h-20 rounded-2xl overflow-hidden border border-[#EDE3D7] shrink-0">
                  <Image
                    src={LANDING_ASSETS.renovationInterior.src}
                    alt={LANDING_ASSETS.renovationInterior.alt}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736F]">
                    New Request
                  </p>
                  <p className="text-base sm:text-lg font-extrabold text-[#171717] leading-snug mt-0.5">
                    6 Additional Spotlights
                  </p>
                  <p className="text-xs text-[#77736F] mt-0.5">
                    Original BOQ Rate: <strong className="text-[#171717]">₹850 / point</strong>
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white border border-[#EDE3D7] p-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#77736F] block">
                    Proposed Calculation
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-[#171717]">
                    6 × ₹850 = <span className="text-[#F47A16]">₹5,100</span>
                  </span>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF3E8] text-[#ea580c] border border-[#fcd9bd] shrink-0">
                  Proposed
                </span>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl bg-[#FFF3E8] border border-[#fcd9bd] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#c2410c]">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Awaiting Contractor Review
                </span>
                <span className="text-[10px] font-semibold text-[#77736F]">
                  Not yet approved
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
