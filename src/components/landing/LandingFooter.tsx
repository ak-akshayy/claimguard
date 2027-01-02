import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-[#111111] text-white/70 border-t border-white/10 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16] rounded-lg"
            >
              <Image
                src="/varytrail-logo.png"
                alt="VaryTrail logo"
                width={136}
                height={40}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-white/65">
              Scope-change intelligence &amp; variation records for contractors.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
            <a href="#how" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#product" className="hover:text-white transition-colors">
              Product
            </a>
            <a href="#why-varytrail" className="hover:text-white transition-colors">
              Why VaryTrail
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <a
              href="mailto:feedback@varytrail.in"
              className="text-[#F47A16] hover:text-[#ff8a4c] transition-colors"
            >
              feedback@varytrail.in
            </a>
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-white/50">
          <p>Prototype v0.1 • Illustrative sample data shown.</p>
          <p>VaryTrail does not provide legal advice or guarantee payment.</p>
        </div>
      </div>
    </footer>
  );
};
