'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Play,
  FileText,
  Scale,
  Calculator,
  BadgeCheck,
  MessageSquare,
  Camera,
  Sparkles,
  Check,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

const STEPS = [
  {
    num: '1',
    title: 'Upload BOQ',
    subtitle: 'Add your project document.',
    icon: FileText,
  },
  {
    num: '2',
    title: 'Compare Changes',
    subtitle: "See what's extra.",
    icon: Scale,
  },
  {
    num: '3',
    title: 'Calculate Cost',
    subtitle: 'Get the exact impact.',
    icon: Calculator,
  },
  {
    num: '4',
    title: 'Get Approval',
    subtitle: 'Before you build.',
    icon: BadgeCheck,
  },
];

export const HowItWorks: React.FC = () => {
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
    <section id="how" className="scroll-mt-20">
      {/* Top Dark Cinematic Showcase (Photo 3) */}
      <div className="relative bg-[#171717] text-white py-16 sm:py-24 overflow-hidden">
        <Image
          src={LANDING_ASSETS.completionSite.src}
          alt={LANDING_ASSETS.completionSite.alt}
          fill
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#171717]/95 via-[#171717]/80 to-[#171717]/55"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <Reveal>
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90">
                    <Sparkles className="w-3.5 h-3.5 text-[#F47A16]" aria-hidden="true" />
                    AI-Powered Scope Intelligence
                  </span>

                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    VaryTrail turns changes into{' '}
                    <span className="text-[#F47A16] underline decoration-[#F47A16]/70 underline-offset-4">
                      clear decisions.
                    </span>
                  </h2>

                  <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-lg">
                    Upload your BOQ, compare site requests, calculate the cost and get approval — before you build.
                  </p>
                </div>
              </Reveal>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleTryDemo}
                  disabled={demoLoading}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full shadow-lg shadow-[#F47A16]/25 transition-colors"
                >
                  {demoLoading ? 'Opening...' : 'Try Demo Account'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href="#product"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/18 text-white border border-white/25 font-semibold text-xs sm:text-sm px-6 py-3 rounded-full transition-colors"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  See How It Works
                </a>
              </div>
            </div>

            {/* Right Laptop Dashboard Preview + Floating Bubbles (Photo 3) */}
            <div className="lg:col-span-6 perspective-scene">
              <Reveal delayMs={90}>
                <div className="relative pt-8">
                  {/* Floating Chat Bubbles */}
                  <div className="flex flex-wrap justify-between gap-2 mb-3 lg:mb-0">
                    <div className="lg:absolute lg:-top-2 lg:left-6 z-20 rounded-2xl bg-white text-[#171717] px-3.5 py-2 shadow-xl border border-[#EDE3D7] flex items-center gap-2 text-xs font-bold">
                      <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      Add 6 spotlights in hall
                    </div>

                    <div className="lg:absolute lg:top-0 lg:right-4 z-20 rounded-2xl bg-white text-[#171717] px-3.5 py-2 shadow-xl border border-[#EDE3D7] flex items-center gap-2 text-xs font-bold">
                      <span className="w-6 h-6 rounded-full bg-[#FAF5EE] border border-[#EDE3D7] text-[#171717] flex items-center justify-center shrink-0">
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      Extend false ceiling here
                    </div>
                  </div>

                  {/* Laptop Mockup */}
                  <div className="float-card-3d rounded-3xl bg-[#FAF5EE] text-[#171717] border-4 border-[#2a2a2a] shadow-2xl overflow-hidden p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-[#77736F]">Good Morning,</p>
                        <p className="text-sm font-extrabold text-[#171717]">Rajesh Kumar 👋</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#F47A16] text-white text-[10px] font-bold">
                        + New Project
                      </span>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-r from-[#FFF3E8] to-[#FFDEC2] p-3.5 flex items-center justify-between gap-3">
                      <div className="text-xs font-extrabold text-[#171717] leading-snug">
                        Know what changed. Know what it costs.
                        <span className="block text-[#F47A16]">Get it approved before you build.</span>
                      </div>
                      <div className="hidden sm:flex flex-col gap-1 shrink-0 text-[10px] font-bold">
                        <span className="bg-white px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Check className="w-2.5 h-2.5 text-emerald-600" /> Compare Scope
                        </span>
                        <span className="bg-white px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Check className="w-2.5 h-2.5 text-emerald-600" /> Track Approval
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'Active', val: '2' },
                        { label: 'Pending', val: '3' },
                        { label: 'Done', val: '1' },
                        { label: 'Unbilled', val: '₹15,250' },
                      ].map((kpi) => (
                        <div key={kpi.label} className="rounded-xl bg-white border border-[#EDE3D7] p-2">
                          <p className="text-xs sm:text-sm font-extrabold text-[#171717]">{kpi.val}</p>
                          <p className="text-[10px] text-[#77736F]">{kpi.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Warm Cream 4-Step Strip (Photo 3) */}
      <div className="bg-[#FAF5EE] text-[#171717] py-12 sm:py-16 border-b border-[#EDE3D7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-3 space-y-2">
              <div className="inline-flex items-center gap-2">
                <span className="w-5 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#77736F]">
                  HOW IT WORKS
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171717] leading-tight">
                From site instruction to{' '}
                <span className="text-[#F47A16]">approved claim.</span>
              </h3>
            </div>

            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="relative rounded-2xl bg-white border border-[#EDE3D7] p-4 sm:p-5 text-center space-y-2.5 shadow-2xs"
                  >
                    <span className="mx-auto w-7 h-7 rounded-full bg-[#F47A16] text-white text-xs font-extrabold flex items-center justify-center">
                      {step.num}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#FAF5EE] border border-[#EDE3D7] text-[#171717] flex items-center justify-center mx-auto">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#171717]">{step.title}</p>
                      <p className="text-xs text-[#77736F] mt-0.5">{step.subtitle}</p>
                    </div>
                    {idx < STEPS.length - 1 && (
                      <ArrowRight
                        className="hidden lg:block w-4 h-4 text-[#77736F] absolute -right-3 top-1/2 -translate-y-1/2 z-10"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
