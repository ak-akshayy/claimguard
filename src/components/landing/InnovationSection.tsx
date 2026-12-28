'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  FileEdit,
  HelpCircle,
  Scale,
  Calculator,
  Lock,
  GitMerge,
  FileCheck2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Reveal } from './Reveal';

type ClassKey = 'A' | 'B' | 'C' | 'D';

const AI_CLASSIFICATIONS: Array<{
  key: ClassKey;
  code: string;
  title: string;
  summary: string;
  exampleRequest: string;
  agreementRef: string;
  outcome: string;
  badgeClass: string;
  borderClass: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'A',
    code: 'A',
    title: 'ALREADY INCLUDED',
    summary: 'The requested work appears to be covered by the original agreement.',
    exampleRequest: '"Provide primer and two coats of emulsion in the living room."',
    agreementRef: 'BOQ Item #3: Wall painting — 1,200 sq. ft. (2 coats emulsion + primer)',
    outcome: 'Not flagged as extra. Prevents unnecessary disputes over base-scope items.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderClass: 'border-emerald-300 bg-emerald-50/40',
    icon: CheckCircle2,
  },
  {
    key: 'B',
    code: 'B',
    title: 'POTENTIAL ADDITIONAL WORK',
    summary: 'The new request appears to fall outside the original scope and requires contractor review.',
    exampleRequest: '"Add six additional spotlights in the drawing room."',
    agreementRef: 'BOQ Item #1: 12 electrical points @ ₹850/point (New points exceed 12)',
    outcome: '6 × ₹850 = ₹5,100 proposed variation (pending human review & client sign-off).',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    borderClass: 'border-rose-300 bg-rose-50/40',
    icon: ShieldAlert,
  },
  {
    key: 'C',
    code: 'C',
    title: 'QUANTITY / SPECIFICATION CHANGE',
    summary: 'An existing item has changed in quantity or specification.',
    exampleRequest: '"Extend the gypsum false ceiling into the dining passage."',
    agreementRef: 'BOQ Item #2: False ceiling — 400 sq. ft. @ ₹95/sq. ft.',
    outcome: 'Linked to existing BOQ item; asks for exact additional sq. ft. before pricing.',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    borderClass: 'border-blue-300 bg-blue-50/40',
    icon: FileEdit,
  },
  {
    key: 'D',
    code: 'D',
    title: 'NEEDS CLARIFICATION',
    summary: 'The request or original agreement does not contain enough information for a confident conclusion.',
    exampleRequest: '"Thoda aur kaam kar do" or a missing BOQ item under a Lump Sum contract.',
    agreementRef: 'Drawings / Specs checked; missing quantity, rate, or scope boundary.',
    outcome: 'AI refuses to guess quantities or rates and lists clarification questions.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    borderClass: 'border-amber-300 bg-amber-50/40',
    icon: HelpCircle,
  },
];

const PILLARS = [
  'Original agreement understanding',
  'Contract-aware scope comparison',
  'Instruction-first records',
  'Contract-rate-first pricing',
  'Human-confirmed decisions',
  'Version-preserved approval',
  'Connected completion evidence',
];

export const InnovationSection: React.FC = () => {
  const [activeClass, setActiveClass] = useState<ClassKey>('B');
  const [contractMode, setContractMode] = useState<'lump_sum' | 'remeasurable'>('lump_sum');
  const [readinessTab, setReadinessTab] = useState<'pre' | 'comp'>('pre');

  const selectedClass =
    AI_CLASSIFICATIONS.find((c) => c.key === activeClass) || AI_CLASSIFICATIONS[1];

  return (
    <section
      id="solution"
      className="bg-white py-16 sm:py-24 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
        {/* 1. Main Heading */}
        <Reveal>
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Scope-Change Intelligence
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#12141A]">
              Not every new request is extra work. VaryTrail checks first.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Before suggesting a potential variation, VaryTrail examines your original project agreement—BOQ line items, drawings, and specifications—so contractors and clients start from the same baseline.
            </p>
          </div>
        </Reveal>

        {/* 2. Four Interactive AI Classifications */}
        <Reveal delayMs={50}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#12141A]">
                Four structured classifications (click any card to inspect)
              </h3>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                AI suggestion, human decision
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {AI_CLASSIFICATIONS.map((item) => {
                const Icon = item.icon;
                const isActive = item.key === activeClass;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveClass(item.key)}
                    className={`text-left rounded-2xl border p-4 sm:p-5 transition-all flex flex-col justify-between gap-3 ${
                      isActive
                        ? `${item.borderClass} ring-2 ring-[#12141A]/15 shadow-xs`
                        : 'bg-[#FAF8F5] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeClass}`}>
                          <Icon className="w-3 h-3" aria-hidden="true" />
                          {item.code}
                        </span>
                      </div>
                      <h4 className="font-display text-xs sm:text-sm font-extrabold text-[#12141A]">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Classification Detail Panel */}
            <div className="rounded-2xl bg-[#FAF8F5] border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Sample Request ({selectedClass.code}. {selectedClass.title})
                </span>
                <p className="font-bold text-slate-900 mt-1">{selectedClass.exampleRequest}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Original Agreement Reference
                </span>
                <p className="font-semibold text-slate-800 mt-1">{selectedClass.agreementRef}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  VaryTrail Output
                </span>
                <p className="text-slate-700 mt-1">{selectedClass.outcome}</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 3. Contract-Aware Comparison + 4. Change Impact Intelligence */}
        <Reveal delayMs={70}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Contract-Aware Comparison */}
            <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F5] border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-brand-600" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#12141A]">
                    Contract-Aware Comparison
                  </h3>
                </div>

                <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                  <button
                    type="button"
                    onClick={() => setContractMode('lump_sum')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      contractMode === 'lump_sum'
                        ? 'bg-[#12141A] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Lump Sum
                  </button>
                  <button
                    type="button"
                    onClick={() => setContractMode('remeasurable')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      contractMode === 'remeasurable'
                        ? 'bg-[#12141A] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Remeasurable
                  </button>
                </div>
              </div>

              {contractMode === 'lump_sum' ? (
                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2 text-xs">
                  <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    Lump Sum Rule Enforced
                  </span>
                  <p className="font-bold text-slate-900 text-sm">
                    A missing BOQ item must not automatically be treated as additional work.
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    VaryTrail checks available drawings and specifications first, and classifies an unmapped BOQ item as <strong>D. Needs Clarification</strong> so the contractor verifies scope boundaries before claiming extra.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2 text-xs">
                  <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                    Remeasurable BOQ Rule
                  </span>
                  <p className="font-bold text-slate-900 text-sm">
                    Use applicable BOQ rates and compare measured quantities according to contract terms.
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    Extra quantities are linked directly to the matching BOQ line item, drawing, or specification and priced at the agreed contract unit rate.
                  </p>
                </div>
              )}
            </div>

            {/* Change Impact Intelligence */}
            <div className="lg:col-span-5 rounded-2xl bg-[#12141A] text-white border border-white/10 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-brand-400" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-white">
                  Change Impact Intelligence
                </h3>
              </div>
              <div className="rounded-xl bg-white/[0.05] border border-white/10 p-4 space-y-2">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                  Transparent Contract-Rate Math
                </span>
                <p className="font-mono text-sm sm:text-base font-bold text-brand-400">
                  6 additional electrical points × ₹850 = ₹5,100
                </p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Original contract rates are always prioritised. If a rate or quantity is missing from the request or BOQ, VaryTrail asks for clarification instead of inventing figures.
              </p>
            </div>
          </div>
        </Reveal>

        {/* 5. Two-Stage Readiness + 6. Approval Lock */}
        <Reveal delayMs={90}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Two-Stage Readiness (Interactive Tabs) */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#12141A]">
                  Two-Stage Readiness Scoring (100 pts)
                </h3>
                <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-slate-200 p-1">
                  <button
                    type="button"
                    onClick={() => setReadinessTab('pre')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      readinessTab === 'pre'
                        ? 'bg-[#12141A] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Pre-Work
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadinessTab('comp')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      readinessTab === 'comp'
                        ? 'bg-[#12141A] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Completion
                  </button>
                </div>
              </div>

              {readinessTab === 'pre' ? (
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-slate-200 space-y-2 text-xs">
                  <strong className="text-slate-900 block">1. Pre-Work Approval Readiness (100 pts)</strong>
                  <p className="text-slate-600">
                    Measures completeness of proposed scope, price, supporting records and client approval before work starts.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                    {[
                      ['BOQ Check', '20'],
                      ['Scope & Qty', '20'],
                      ['Price', '20'],
                      ['Before Photo', '10'],
                      ['Approval', '30'],
                    ].map(([label, pts]) => (
                      <div key={label} className="bg-white rounded-lg border border-slate-200 p-2 text-center">
                        <span className="text-[10px] text-slate-500 block">{label}</span>
                        <strong className="text-sm text-[#12141A]">{pts}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-slate-200 space-y-2 text-xs">
                  <strong className="text-slate-900 block">2. Completion Evidence Readiness (100 pts)</strong>
                  <p className="text-slate-600">
                    Measures completeness of approved version, final quantity, photographs and completion record after work finishes.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                    {[
                      ['Approved vN', '25'],
                      ['After Photos', '25'],
                      ['Comp. Date', '15'],
                      ['Confirmed', '15'],
                      ['Final Amt', '20'],
                    ].map(([label, pts]) => (
                      <div key={label} className="bg-white rounded-lg border border-slate-200 p-2 text-center">
                        <span className="text-[10px] text-slate-500 block">{label}</span>
                        <strong className="text-sm text-[#12141A]">{pts}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Readiness scores measure documentation completeness only. They do not guarantee payment or legal enforceability.
              </p>
            </div>

            {/* Approval Lock & Version History */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-600" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#12141A]">
                  Approval Lock &amp; Version History
                </h3>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                  <div>
                    <strong className="text-emerald-950 block">Version 1 — Approved</strong>
                    <span className="text-emerald-800">Earlier approval remains preserved</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-800">Locked</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                  <div>
                    <strong className="text-amber-950 block">Version 2 — Revised price or scope</strong>
                    <span className="text-amber-800">Fresh client approval required</span>
                  </div>
                  <span className="font-mono font-bold text-amber-800">Pending</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                <GitMerge className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>Optional approval route: <strong>Consultant → Project Manager → Client</strong></span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 7. Evidence-to-Claim Chain */}
        <Reveal delayMs={100}>
          <div className="rounded-2xl bg-[#FAF8F5] border border-slate-200 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-brand-600" aria-hidden="true" />
              <h3 className="font-display text-sm sm:text-base font-bold text-[#12141A]">
                Chronological Evidence-to-Claim Pack
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[
                'Written instruction',
                'BOQ / drawing reference',
                'Proposed price',
                'Approval (v1/v2)',
                'Completion photos',
                'Final amount',
              ].map((node, i, arr) => (
                <React.Fragment key={node}>
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-800">
                    {node}
                  </span>
                  {i < arr.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </Reveal>

        {/* 8. Central Differentiation */}
        <Reveal delayMs={110}>
          <div className="rounded-2xl bg-[#12141A] text-white border border-white/10 p-6 sm:p-8 space-y-6">
            <div className="max-w-3xl space-y-2.5">
              <div className="flex items-center gap-2 text-brand-400 text-xs font-semibold uppercase tracking-widest">
                <Layers className="w-4 h-4" aria-hidden="true" />
                Why VaryTrail Is Different
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Your tools store information. VaryTrail connects it.
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                WhatsApp holds site requests, Excel holds BOQ rates, paper quotations hold baseline terms, and phone galleries hold site photos. Each tool stores a piece of the record, but none of them link those pieces into a single contract-aware variation trail.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar}
                  className="rounded-xl bg-white/[0.05] border border-white/10 px-3.5 py-2.5 font-semibold text-slate-100 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden="true" />
                  <span>{pillar}</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
              Implemented in this working prototype: BOQ/drawing/spec comparison, instruction-first gating, contract-rate pricing, v1/v2 approval lock, 3-step approval route, readiness scoring, and Evidence Pack PDF. Planned: automated WhatsApp Business delivery and live Razorpay billing.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
