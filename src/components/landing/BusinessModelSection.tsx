import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';

const TIERS = [
  {
    name: 'FREE',
    price: '₹0',
    period: '/month',
    description: '3 variations per month and basic PDFs.',
    primary: false,
  },
  {
    name: 'CONTRACTOR',
    price: '₹499',
    period: '/month',
    badge: 'Proposed primary starting plan',
    description: 'Scope comparison, variation orders, approval records and readiness scores.',
    primary: true,
  },
  {
    name: 'PRO',
    price: '₹1,499',
    period: '/month',
    description: 'Multiple projects, advanced analysis and evidence packs.',
    primary: false,
  },
  {
    name: 'BUSINESS',
    price: '₹3,999',
    period: '/month',
    description: 'Team access, multiple sites and advanced reporting.',
    primary: false,
  },
];

export const BusinessModelSection: React.FC = () => {
  return (
    <section id="pricing" className="bg-white py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                Business Model
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12141A]">
                A focused SaaS model for independent contractors.
              </h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              Open interactive pricing page
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                  tier.primary
                    ? 'bg-[#12141A] text-white border-[#12141A] ring-2 ring-brand-500/40 shadow-md'
                    : 'bg-[#FAF8F5] text-slate-900 border-slate-200'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold tracking-wider uppercase ${
                        tier.primary ? 'text-brand-400' : 'text-slate-500'
                      }`}
                    >
                      {tier.name}
                    </span>
                  </div>

                  {tier.badge && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {tier.badge}
                    </span>
                  )}

                  <div>
                    <span className="font-display text-3xl font-extrabold">{tier.price}</span>
                    <span className={`text-xs ${tier.primary ? 'text-slate-300' : 'text-slate-500'}`}>
                      {tier.period}
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed flex items-start gap-2 ${
                      tier.primary ? 'text-slate-200' : 'text-slate-600'
                    }`}
                  >
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        tier.primary ? 'text-brand-400' : 'text-emerald-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{tier.description}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={90}>
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <strong className="text-slate-700">Pricing hypothesis notice:</strong> These prices are hypotheses to be validated through contractor interviews and pilot use, not proven willingness-to-pay results.
          </p>
        </Reveal>
      </div>
    </section>
  );
};
