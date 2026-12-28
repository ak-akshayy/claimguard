import React from 'react';
import { Reveal } from './Reveal';

const STEPS = [
  {
    number: '01',
    title: 'Upload original agreement',
    description:
      'Upload your original BOQ or quotation (PDF, CSV/Excel, or image) and note drawing or specification references.',
  },
  {
    number: '02',
    title: 'Record the instruction',
    description:
      'Log who asked for the extra work, date and time, channel (WhatsApp, email, site, or verbal), and attach a screenshot.',
  },
  {
    number: '03',
    title: 'Compare, price and obtain approval',
    description:
      'Compare against your BOQ, confirm contract rates, and share a 7-day approval link—or route through Consultant, PM, and Client.',
  },
  {
    number: '04',
    title: 'Record completion and generate the payment evidence pack',
    description:
      'Add dated completion photos, completion date, and final amount to export an ordered, claim-ready PDF pack.',
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how"
      className="bg-slate-50 py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              How It Works
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Four clear steps from site instruction to billing evidence
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="rounded-2xl bg-white border border-slate-200/90 p-6 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-navy-900 text-brand-400 font-display font-extrabold text-sm">
                    {step.number}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
};
