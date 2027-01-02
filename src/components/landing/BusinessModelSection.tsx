import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';

const TIERS = [
  {
    name: 'FREE',
    price: '₹0',
    period: '/month',
    description: 'Up to 3 variations per month and basic PDF exports.',
    primary: false,
  },
  {
    name: 'CONTRACTOR',
    price: '₹499',
    period: '/month',
    badge: 'Proposed starting plan',
    description: 'Scope comparison, variation orders, approval lock & readiness scores.',
    primary: true,
  },
  {
    name: 'PRO',
    price: '₹1,499',
    period: '/month',
    description: 'Multiple active sites, advanced analysis & Evidence-to-Claim packs.',
    primary: false,
  },
  {
    name: 'BUSINESS',
    price: '₹3,999',
    period: '/month',
    description: 'Team workflows, multi-site oversight & custom reporting.',
    primary: false,
  },
];

export const BusinessModelSection: React.FC = () => {
  return (
    <section
      id="pricing"
      className="bg-[#FAF5EE] text-[#171717] py-16 sm:py-24 border-t border-[#EDE3D7] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                  BUSINESS MODEL
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171717]">
                Simple Plans. Clear Value.
              </h2>
            </div>

            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F47A16] hover:text-[#ea580c] self-start md:self-auto"
            >
              View plan details
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-3xl border p-6 flex flex-col justify-between gap-5 transition-all ${
                  tier.primary
                    ? 'bg-[#171717] text-white border-[#171717] ring-2 ring-[#F47A16]/40 shadow-xl'
                    : 'bg-white text-[#171717] border-[#EDE3D7] shadow-2xs'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold tracking-widest uppercase ${
                        tier.primary ? 'text-[#F47A16]' : 'text-[#77736F]'
                      }`}
                    >
                      {tier.name}
                    </span>
                  </div>

                  {tier.badge && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F47A16]/20 text-[#ff8a4c] border border-[#F47A16]/30">
                      {tier.badge}
                    </span>
                  )}

                  <div>
                    <span className="font-display text-3xl font-extrabold">{tier.price}</span>
                    <span className={`text-xs ${tier.primary ? 'text-white/65' : 'text-[#77736F]'}`}>
                      {tier.period}
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed flex items-start gap-2 ${
                      tier.primary ? 'text-white/80' : 'text-[#77736F]'
                    }`}
                  >
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        tier.primary ? 'text-[#F47A16]' : 'text-emerald-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{tier.description}</span>
                  </p>
                </div>

                <Link
                  href="/pricing"
                  className={`w-full min-h-[40px] inline-flex items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    tier.primary
                      ? 'bg-[#F47A16] hover:bg-[#ea580c] text-white'
                      : 'bg-[#FAF5EE] hover:bg-[#EDE3D7] text-[#171717] border border-[#EDE3D7]'
                  }`}
                >
                  Explore {tier.name}
                </Link>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={90}>
          <p className="text-xs text-[#77736F] bg-white border border-[#EDE3D7] rounded-2xl px-5 py-3.5">
            <strong className="text-[#171717]">Prototype pricing note:</strong> Proposed pricing. Subject to validation through pilot usage. Live online subscription checkout is not enabled in this prototype.
          </p>
        </Reveal>
      </div>
    </section>
  );
};
