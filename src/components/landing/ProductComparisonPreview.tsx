'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle, FileText, ArrowRight } from 'lucide-react';

interface ComparisonScenario {
  id: string;
  tabLabel: string;
  contractType: string;
  requestText: string;
  instructionMeta: string;
  originalScope: string;
  boqReference: string;
  classification: string;
  badgeStyle: string;
  calculation: string;
  approvalStatus: string;
  nextAction: string;
  reason: string;
}

const SCENARIOS: ComparisonScenario[] = [
  {
    id: 'spotlights',
    tabLabel: '1. Extra Spotlights (Sharma 2BHK)',
    contractType: 'Remeasurable BOQ',
    requestText: '"Drawing room mein 6 extra spotlight lagwa do."',
    instructionMeta: 'WhatsApp • From Amit Sharma • Recorded before work',
    originalScope: '12 electrical points included in Drawing Room & Bedrooms',
    boqReference: 'BOQ Item #3: Electrical points (12 points @ ₹850/point)',
    classification: 'Potential Additional Work',
    badgeStyle: 'bg-rose-50 text-rose-800 border-rose-200',
    calculation: '6 points × ₹850 = ₹5,100 (Contract BOQ rate)',
    approvalStatus: 'Awaiting Client Sign-off (v1)',
    nextAction: 'Contractor confirms ₹5,100 and sends 7-day approval link',
    reason: 'Adds 6 new points beyond the 12 points covered in the original BOQ.',
  },
  {
    id: 'ceiling',
    tabLabel: '2. Ceiling Extension (Unclear Qty)',
    contractType: 'Remeasurable BOQ',
    requestText: '"False ceiling ko thoda extend kar do."',
    instructionMeta: 'Site walk • From Client • Needs measurement',
    originalScope: '400 sq ft gypsum false ceiling in Drawing room & Bedrooms',
    boqReference: 'BOQ Item #1: False ceiling (400 sq ft @ ₹95/sq ft)',
    classification: 'Quantity or Specification Change',
    badgeStyle: 'bg-blue-50 text-blue-800 border-blue-200',
    calculation: 'Rate: ₹95/sq ft (BOQ) • Quantity missing — AI will not guess',
    approvalStatus: 'Draft (Needs Quantity Clarification)',
    nextAction: 'Measure exact sq ft on site before pricing or sending for approval',
    reason: 'Modifies existing False ceiling scope, but exact extended sq ft is missing.',
  },
  {
    id: 'lumpsum',
    tabLabel: '3. Lump-Sum Missing Item',
    contractType: 'Lump Sum Contract',
    requestText: '"Add concealed pelmet power in 3 bedrooms."',
    instructionMeta: 'Email • From Owner Rep • Checked against drawings',
    originalScope: 'No separate line item in BOQ summary',
    boqReference: 'Drawings: DWG-E-102 • No matching BOQ rate',
    classification: 'Needs Clarification',
    badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
    calculation: 'Not priced automatically — non-BOQ item flagged for review',
    approvalStatus: 'Clarification Required (Never Auto-Marked Extra)',
    nextAction: 'Check DWG-E-102 & specs to confirm if included in lump sum',
    reason: 'In lump-sum contracts, missing BOQ items must be clarified before claiming extra.',
  },
];

export const ProductComparisonPreview: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('spotlights');
  const active = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];

  return (
    <section className="bg-slate-50 py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              How VaryTrail Compares Scope
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              See an original-versus-requested comparison
            </h2>
            <p className="text-sm text-slate-600">
              Click a scenario below to see how VaryTrail checks your agreement, applies contract rules, and keeps you in control.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 self-start md:self-auto">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            AI suggestion, human decision
          </span>
        </div>

        {/* Scenario Switcher */}
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                s.id === activeId
                  ? 'bg-navy-900 text-white border-navy-900 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {s.tabLabel}
            </button>
          ))}
        </div>

        {/* Comparison Table Card */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-400" />
              Sample Comparison • {active.contractType}
            </span>
            <span className="text-slate-300">Illustrative sample data</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            {/* Original vs Requested */}
            <div className="lg:col-span-5 p-5 sm:p-6 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Client Request &amp; Instruction
                </span>
                <p className="text-sm font-bold text-slate-900 mt-1">{active.requestText}</p>
                <p className="text-xs text-slate-500 mt-0.5">{active.instructionMeta}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Original Agreement (BOQ / Drawings)
                </span>
                <p className="text-xs font-semibold text-slate-900">{active.originalScope}</p>
                <p className="text-[11px] text-slate-600">{active.boqReference}</p>
              </div>
            </div>

            {/* AI Suggestion & Contractor Control */}
            <div className="lg:col-span-7 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${active.badgeStyle}`}>
                    {active.id === 'lumpsum' ? (
                      <HelpCircle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    {active.classification}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  AI suggestion — human review required
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Reason:</strong> {active.reason}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Calculation / Pricing
                  </span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{active.calculation}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Approval Status
                  </span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">{active.approvalStatus}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 bg-brand-50/70 border border-brand-200/80 px-3.5 py-2.5 rounded-xl">
                <ArrowRight className="w-4 h-4 shrink-0" />
                <span>Next action: {active.nextAction}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
