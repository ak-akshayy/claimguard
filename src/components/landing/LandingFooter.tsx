import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-navy-950 text-slate-400 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          >
            <Image
              src="/claimguard-mark.svg"
              alt="ClaimGuard logo"
              width={28}
              height={28}
              className="rounded-md"
            />
            <span className="font-display font-bold text-base text-white tracking-tight">
              ClaimGuard
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-brand-300 border border-brand-500/30">
              Prototype
            </span>
          </Link>
          <p className="text-xs text-slate-300">
            Turn every change into approved income.
          </p>
        </div>

        <p className="text-xs text-slate-400 max-w-md sm:text-right leading-relaxed">
          ClaimGuard does not provide legal advice or guarantee payment.
        </p>
      </div>
    </footer>
  );
};
