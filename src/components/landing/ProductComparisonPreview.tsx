'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ShieldCheck,
  IndianRupee,
  Handshake,
  Zap,
  Check,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

export const ProductComparisonPreview: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleOpenDemo = async () => {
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
    <section
      id="product"
      className="relative bg-[#FAF5EE] text-[#171717] py-16 sm:py-24 overflow-hidden scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Narrative (Photo 4) */}
          <div className="lg:col-span-4 space-y-6">
            <Reveal>
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF3E8] border border-[#fcd9bd] text-xs font-bold text-[#c2410c]">
                  <Zap className="w-3.5 h-3.5 text-[#F47A16]" aria-hidden="true" />
                  Simple. Smart. Powerful.
                </span>

                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#171717]">
                  Track every change. Get approval,{' '}
                  <span className="text-[#F47A16] underline decoration-[#F47A16]/70 underline-offset-4">
                    with confidence.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-[#77736F] leading-relaxed">
                  VaryTrail helps you manage scope changes with complete clarity and transparency.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                {[
                  { icon: ShieldCheck, label: 'Prevent Unbilled Work' },
                  { icon: IndianRupee, label: 'Protect Your Revenue' },
                  { icon: Handshake, label: 'Build Trust with Clients' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white border border-[#EDE3D7] p-3 text-center space-y-2 shadow-2xs"
                    >
                      <span className="w-8 h-8 rounded-xl bg-[#FFF3E8] text-[#F47A16] flex items-center justify-center mx-auto">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <p className="text-[11px] font-bold text-[#171717] leading-snug">
                        {item.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>

          {/* Right 3 Floating Cards (Photo 4) */}
          <div className="lg:col-span-8 perspective-scene">
            <Reveal delayMs={90}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Card 1: BOQ Comparison */}
                <div className="md:col-span-5 float-card-3d rounded-3xl bg-white border border-[#EDE3D7] p-4 shadow-xl space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#EDE3D7]">
                    <Image
                      src="/varytrail-logo.png"
                      alt="VaryTrail"
                      width={88}
                      height={24}
                      className="h-5 w-auto rounded bg-[#171717] px-1.5 py-0.5 object-contain"
                    />
                    <span className="text-xs font-extrabold text-[#171717]">BOQ Comparison</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-2xl bg-[#FAF5EE] border border-[#EDE3D7] p-3 space-y-1.5">
                      <span className="font-bold text-[#77736F] block">Original BOQ</span>
                      <p className="font-bold text-[#171717]">Electrical Points (12 nos.)</p>
                      <p className="text-[#77736F]">₹850 / pt</p>
                      <div className="pt-2 border-t border-[#EDE3D7]">
                        <span className="text-[10px] text-[#77736F] block">Total</span>
                        <strong className="text-xs text-[#171717]">₹5,00,000</strong>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#FFF3E8] border border-[#fcd9bd] p-3 space-y-1.5">
                      <span className="font-bold text-[#c2410c] block">With Change</span>
                      <p className="font-bold text-[#171717]">+ 6 Spotlights</p>
                      <p className="text-[#c2410c]">₹850 / pt</p>
                      <div className="pt-2 border-t border-[#fcd9bd]">
                        <span className="text-[10px] text-[#c2410c] block">Total</span>
                        <strong className="text-xs text-[#F47A16]">₹5,85,000 ↑</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: Variation Request */}
                <div className="md:col-span-4 float-card-3d rounded-3xl bg-white border border-[#EDE3D7] p-4 shadow-xl space-y-3">
                  <p className="text-xs font-extrabold text-[#171717]">Variation Request</p>

                  <div className="relative h-24 rounded-2xl overflow-hidden border border-[#EDE3D7]">
                    <Image
                      src={LANDING_ASSETS.renovationInterior.src}
                      alt={LANDING_ASSETS.renovationInterior.alt}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-[#77736F]">Client Request:</p>
                    <p className="text-xs font-bold text-[#171717]">
                      &ldquo;Add 6 more spotlights in hall&rdquo;
                    </p>
                    <p className="text-xs font-extrabold text-[#171717] pt-1">
                      Impact : <span className="text-[#F47A16]">₹5,100</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    disabled={loading}
                    className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 bg-[#F47A16] hover:bg-[#ea580c] text-white text-xs font-bold rounded-full shadow-sm transition-colors"
                  >
                    {loading ? 'Opening...' : 'Send for Approval'}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Card 3: Approved! */}
                <div className="md:col-span-3 float-card-3d rounded-3xl bg-white border border-[#EDE3D7] p-4 shadow-xl text-center space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
                    <Check className="w-6 h-6 stroke-[3]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-[#171717]">Approved!</p>
                    <p className="text-[11px] text-[#77736F] mt-0.5">Your claim is ready.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    disabled={loading}
                    className="w-full min-h-[36px] inline-flex items-center justify-center gap-1 border border-[#EDE3D7] hover:border-[#F47A16] text-xs font-bold text-[#171717] rounded-full transition-colors"
                  >
                    View Details <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
