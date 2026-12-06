import React from 'react';
import {
  FileSearch,
  Calculator,
  Lock,
  Camera,
  Receipt,
} from 'lucide-react';
import { Reveal } from './Reveal';

const SOLUTION_ITEMS = [
  {
    icon: FileSearch,
    title: 'Understand scope',
    problem: '"Was this already included?"',
    claimGuard:
      'BOQ upload and item-level comparison with 4 classes: Already Included, Potential Additional Work, Quantity/Specification Change, Needs Clarification.',
  },
  {
    icon: Calculator,
    title: 'Price the change',
    problem: '"Yes bol diya, rate nahi bataya"',
    claimGuard:
      'Change impact estimate. Contractor confirms every number.',
  },
  {
    icon: Lock,
    title: 'Get approval',
    problem: '"I never approved this"',
    claimGuard:
      'Secure client link, Approval Lock, version history.',
  },
  {
    icon: Camera,
    title: 'Keep proof',
    problem: '"Photos and chats are scattered"',
    claimGuard:
      'Before/after photos and a chronological evidence pack.',
  },
  {
    icon: Receipt,
    title: 'Prepare the claim',
    problem: '"Bill is not ready"',
    claimGuard:
      'Payment status tracker and a dashboard for unbilled, approved and paid variations.',
  },
];

export const SolutionCards: React.FC = () => {
  return (
    <section
      id="solution"
      className="bg-slate-50 py-16 sm:py-24 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              The Solution
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Har change. Priced. Approved. Proven.
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SOLUTION_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {item.title}
                    </h3>

                    <div className="space-y-3 text-sm">
                      <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                          Problem
                        </span>
                        <p className="text-slate-700 font-medium">{item.problem}</p>
                      </div>

                      <div className="rounded-xl bg-brand-50/50 border border-brand-100 p-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-700 block mb-0.5">
                          ClaimGuard
                        </span>
                        <p className="text-slate-800 leading-relaxed">{item.claimGuard}</p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
