import React from 'react';
import {
  ClipboardList,
  Scale,
  FileSearch,
  Calculator,
  HelpCircle,
  GitMerge,
  History,
  ShieldCheck,
} from 'lucide-react';
import { Reveal } from './Reveal';

const CAPABILITIES = [
  {
    icon: ClipboardList,
    title: 'Instruction Register',
    detail:
      'Log who requested the work, date/time, channel (verbal, WhatsApp, email, or site), description, and screenshot before sending for approval.',
  },
  {
    icon: Scale,
    title: 'Contract-Aware Comparison',
    detail:
      'Supports Lump sum and Remeasurable BOQ contracts. In lump-sum contracts, missing BOQ items are flagged for clarification—never auto-marked extra.',
  },
  {
    icon: FileSearch,
    title: 'BOQ, Drawings & Spec References',
    detail:
      'Compares each request against your BOQ items, drawing numbers, and specifications where available, with a clear one-line reason.',
  },
  {
    icon: Calculator,
    title: 'Contract-Rate-First Pricing',
    detail:
      'Prices changes from your agreed BOQ unit rates first with visible math (e.g. 6 × ₹850 = ₹5,100). Non-contract rates are flagged.',
  },
  {
    icon: HelpCircle,
    title: 'Explicit Clarification',
    detail:
      'When a quantity, rate, or contract interpretation is missing, VaryTrail asks for clarification instead of inventing numbers.',
  },
  {
    icon: GitMerge,
    title: 'Multi-Step Approval Chain',
    detail:
      'Optional Consultant → Project Manager → Client approval route with a live tracker showing who the decision is waiting on.',
  },
  {
    icon: History,
    title: 'Document-Version History',
    detail:
      'Approved versions are locked. Any edit to scope, quantity, or price creates a new version (v2) requiring fresh approval.',
  },
  {
    icon: ShieldCheck,
    title: 'Pre-Work & Completion Readiness',
    detail:
      'Tracks pre-work approval readiness separately from post-work completion evidence readiness (photos, dates, final quantities).',
  },
];

export const SolutionCards: React.FC = () => {
  return (
    <section
      id="solution"
      className="bg-white py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Built for Real Site Conditions
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Every change. Priced, confirmed, and documented.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Designed with senior project-management feedback: AI only suggests, and a human always reviews and confirms before anything is sent.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl bg-slate-50/70 border border-slate-200/90 p-5 flex flex-col gap-3 hover:border-brand-400/70 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-brand-600 shadow-2xs">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
