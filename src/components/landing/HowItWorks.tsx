'use client';

import React, { useState } from 'react';
import { Upload, ClipboardList, Scale, CheckSquare, Camera, ArrowRight, ChevronDown } from 'lucide-react';
import { Reveal } from './Reveal';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Upload the Original Agreement',
    icon: Upload,
    summary: 'Contractor uploads the quotation, BOQ and available drawings or specifications.',
    detail: 'Supports PDF, CSV/Excel, and image BOQs. Contractor reviews and confirms extracted line items before locking the baseline.',
    statusLabel: 'Baseline Locked',
  },
  {
    number: '02',
    title: 'Record the Instruction',
    icon: ClipboardList,
    summary:
      'Record who instructed the work, date and time, channel (verbal, WhatsApp, email, site), exact request and supporting photos.',
    detail: 'VaryTrail enforces instruction-first governance: a variation cannot be sent for client approval without a recorded instruction.',
    statusLabel: 'Instruction Recorded',
  },
  {
    number: '03',
    title: 'Compare and Price',
    icon: Scale,
    summary:
      'Compare against the original agreement. Show BOQ references, quantities, contract rates and proposed financial impact.',
    detail: 'Applies Lump Sum vs. Remeasurable BOQ rules and calculates quantity × contract rate visibly, flagging missing inputs.',
    statusLabel: 'Contractor Review Pending',
  },
  {
    number: '04',
    title: 'Obtain Client Approval',
    icon: CheckSquare,
    summary:
      'Generate a variation document and share its version-specific link. Record client approval, rejection or revision request.',
    detail: 'Optional Consultant → Project Manager → Client approval chain. Approved v1 locks scope and price; edits create v2.',
    statusLabel: 'Approval Pending → Client Approved',
  },
  {
    number: '05',
    title: 'Document Completion',
    icon: Camera,
    summary:
      'Upload completion photographs, record final quantities and generate the Evidence-to-Claim PDF.',
    detail: 'Updates Completion Evidence Readiness and exports a chronological Evidence Pack with payment status tracking.',
    statusLabel: 'Work Completed → Payment Pending',
  },
];

const LIFECYCLE_STATUSES = [
  { label: 'Instruction Recorded', note: 'Request logged (NOT client approval)', tone: 'bg-slate-100 text-slate-800 border-slate-200' },
  { label: 'Contractor Review Pending', note: 'Human checks AI & rates', tone: 'bg-amber-50 text-amber-800 border-amber-200' },
  { label: 'Approval Pending', note: 'Waiting on client sign-off', tone: 'bg-orange-50 text-orange-800 border-orange-200' },
  { label: 'Client Approved', note: 'Version locked (v1)', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { label: 'Work Completed', note: 'After-photos & final qty', tone: 'bg-teal-50 text-teal-800 border-teal-200' },
  { label: 'Payment Pending', note: 'Evidence PDF ready to bill', tone: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
];

export const HowItWorks: React.FC = () => {
  const [expandedStep, setExpandedStep] = useState<string>('01');

  return (
    <section
      id="how"
      className="bg-white py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-3xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Complete Workflow
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#12141A]">
              From an informal request to a documented variation.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              VaryTrail connects the original agreement, client instruction, proposed pricing, approval and completion evidence. Click any step to inspect how it works.
            </p>
          </div>
        </Reveal>

        {/* Connected Expandable 5-Step Timeline */}
        <Reveal delayMs={60}>
          <ol className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              const isExpanded = expandedStep === step.number;
              return (
                <li key={step.number}>
                  <button
                    type="button"
                    onClick={() => setExpandedStep(isExpanded ? '' : step.number)}
                    aria-expanded={isExpanded}
                    className={`w-full h-full text-left rounded-2xl border p-5 flex flex-col justify-between gap-3 transition-all ${
                      isExpanded
                        ? 'bg-white border-brand-500 ring-2 ring-brand-500/15 shadow-xs'
                        : 'bg-[#FAF8F5] border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#12141A] text-brand-400 font-display font-extrabold text-xs">
                          {step.number}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-4 h-4 text-slate-400" aria-hidden="true" />
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                              isExpanded ? 'rotate-180 text-brand-600' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#12141A] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {step.summary}
                      </p>
                      {isExpanded && (
                        <p className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 leading-relaxed">
                          {step.detail}
                        </p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                        {step.statusLabel}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </Reveal>

        {/* Clear Status Distinction Strip */}
        <Reveal delayMs={90}>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Clear Status Distinction (Instruction ≠ Client Approval)
              </span>
              <span className="text-[11px] text-slate-500">
                Recording an instruction never counts as client approval.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {LIFECYCLE_STATUSES.map((st, idx) => (
                <React.Fragment key={st.label}>
                  <div className={`px-3 py-1.5 rounded-xl border text-xs ${st.tone}`}>
                    <strong className="font-bold block leading-tight">{st.label}</strong>
                    <span className="text-[10px] opacity-80">{st.note}</span>
                  </div>
                  {idx < LIFECYCLE_STATUSES.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
