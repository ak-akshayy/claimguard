'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

export const FinalCTA: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [accountLoading, setAccountLoading] = useState(false);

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

  return (
    <section className="relative bg-[#171717] text-white py-20 sm:py-28 overflow-hidden">
      <Image
        src={LANDING_ASSETS.completionSite.src}
        alt={LANDING_ASSETS.completionSite.alt}
        fill
        sizes="100vw"
        className="object-cover object-center opacity-45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/80 to-[#171717]/70"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <div className="space-y-6">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Extra Work Shouldn&apos;t Become Unpaid Work.
            </h2>

            <p className="text-base sm:text-lg text-white/80 max-w-xl mx-auto leading-relaxed">
              Know what&apos;s extra. Get it approved before you build.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleExploreDemo}
                disabled={accountLoading}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] disabled:opacity-60 text-white font-bold text-xs sm:text-sm uppercase tracking-wider px-7 py-3.5 rounded-full shadow-lg shadow-[#F47A16]/25 transition-colors"
              >
                {accountLoading ? 'Opening Demo...' : 'TRY DEMO ACCOUNT'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <Link
                href="/login"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm uppercase tracking-wider px-7 py-3.5 rounded-full backdrop-blur-sm transition-colors"
              >
                SIGN IN
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
