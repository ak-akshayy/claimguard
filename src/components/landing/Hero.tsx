'use client';

import React, { useState } from 'react';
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
    <section className="relative min-h-[650px] lg:min-h-[740px] flex items-center bg-[#171717] text-white overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20">
      <Image
        src={LANDING_ASSETS.heroConstruction.src}
        alt={LANDING_ASSETS.heroConstruction.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center lg:object-[70%_center]"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#171717]/95 via-[#171717]/75 to-[#171717]/25"
      />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Headline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/85">
                SCOPE-CHANGE INTELLIGENCE
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.06] text-white">
              Extra work?
              <br />
              Get it approved
              <br />
              <span className="text-[#F47A16]">before you build.</span>
            </h1>

            <p className="text-base sm:text-lg text-white/85 max-w-xl leading-relaxed font-medium">
              Compare site requests, calculate costs and get approval — instantly.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={demoLoading}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] disabled:opacity-60 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-full shadow-lg shadow-[#F47A16]/25 transition-all"
              >
                {demoLoading ? 'Opening Demo...' : 'Try Demo Account'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#how"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/18 text-white border border-white/25 font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-full backdrop-blur-sm transition-colors"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                See How It Works
              </a>
            </div>
          </div>

          {/* Right Floating Change Request Card (Photo 1) */}
          <div className="lg:col-span-5 perspective-scene flex justify-center lg:justify-end">
            <div className="float-card-3d w-full max-w-sm rounded-3xl bg-[#FAF5EE] text-[#171717] p-5 shadow-2xl shadow-black/45 border border-white/70 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F47A16]" />
                <span className="text-xs font-extrabold text-[#171717]">
                  New Change Request
                </span>
              </div>

              <div className="flex items-center gap-3.5">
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
                  <p className="text-base font-extrabold text-[#171717] leading-snug">
                    6 Additional Spotlights
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#171717] mt-1">
                    6 × ₹850 = <span className="text-[#F47A16]">₹5,100</span>
                  </p>
                </div>
              </div>

              <div className="rounded-full bg-[#FFF3E8] border border-[#fcd9bd] px-4 py-2 text-center">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#c2410c]">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Awaiting Approval
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
