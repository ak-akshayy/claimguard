import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-[#0B0D12] text-slate-400 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          >
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={136}
              height={40}
              className="h-9 w-auto object-contain"
            />
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-brand-300 border border-brand-500/30">
              Prototype
            </span>
          </Link>
          <p className="text-xs text-slate-300">
            Extra work shouldn&apos;t become unpaid work.
          </p>
        </div>

        <p className="text-xs text-slate-400 max-w-md sm:text-right leading-relaxed">
          VaryTrail does not provide legal advice or guarantee payment.
        </p>
      </div>
    </footer>
  );
};
