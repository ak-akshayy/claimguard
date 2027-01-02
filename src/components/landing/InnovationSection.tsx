'use client';

import React, { useState } from 'react';
import {
  FileSearch,
  Calculator,
  Lock,
  FileCheck2,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { Reveal } from './Reveal';

const CAPABILITY_BLOCKS = [
  {
    num: '01.',
    title: 'BOQ INTELLIGENCE',
    description: 'Understand the original agreement before identifying additional work.',
    icon: FileSearch,
  },
  {
    num: '02.',
    title: 'CONTRACT-RATE PRICING',
    description: 'Calculate proposed costs using agreed rates.',
    icon: Calculator,
  },
  {
    num: '03.',
    title: 'APPROVAL LOCK',
    description: 'Preserve exactly what the client approved.',
    icon: Lock,
  },
  {
    num: '04.',
    title: 'EVIDENCE TO CLAIM',
    description: 'Connect instructions, approvals and completion photographs.',
    icon: FileCheck2,
  },
];

const ADVANCED_CAPABILITIES = [
  {
    title: 'Four scope classifications',
    detail: 'Already Included (A), Potential Additional Work (B), Quantity/Spec Change (C), and Needs Clarification (D).',
  },
  {
    title: 'Lump-sum and remeasurable handling',
    detail: 'Missing BOQ items in lump-sum contracts default to Needs Clarification — never auto-marked as extra work.',
  },
  {
    title: 'Two-stage readiness scores',
    detail: 'Pre-Work Approval Readiness (100 pts) and Completion Evidence Readiness (100 pts) measure documentation completeness only.',
  },
  {
    title: 'Multi-step approvals',
    detail: 'Optional Consultant → Project Manager → Client sign-off chain with timestamped history.',
  },
  {
    title: 'Claim notice tracking',
    detail: 'Editable notice deadline reminders (default 28 days) with green, amber, and red status indicators.',
  },
  {
    title: 'Human-confirmed AI decisions',
    detail: 'Every AI output is a suggestion requiring contractor review and confirmation before sending.',
  },
];

export const InnovationSection: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="why-varytrail"
      className="bg-[#171717] text-white py-16 sm:py-24 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <Reveal>
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#F47A16]">
                WHY VARYTRAIL IS DIFFERENT
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              Your Tools Store Information.
              <br />
              <span className="text-[#F47A16]">VaryTrail Connects It.</span>
            </h2>

            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
              WhatsApp, Excel, PDF quotations, and phone galleries store disconnected pieces of a project. VaryTrail links them into a single contract-aware variation workflow.
            </p>
          </div>
        </Reveal>

        {/* 4 Capability Blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {CAPABILITY_BLOCKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.num} delayMs={idx * 60}>
                <div className="h-full rounded-3xl bg-white/[0.04] border border-white/10 hover:border-[#F47A16]/50 p-6 transition-colors flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-widest text-[#F47A16]">
                        {item.num}
                      </span>
                      <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#F47A16]">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-extrabold tracking-wide text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Expandable Advanced Capabilities */}
        <div className="rounded-3xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F47A16]">
                Contract &amp; Verification Depth
              </span>
              <p className="text-sm font-bold text-white mt-0.5">
                Explore how VaryTrail handles classifications, contract types, readiness scores &amp; notices
              </p>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-white/60 shrink-0 transition-transform ${
                expanded ? 'rotate-180 text-[#F47A16]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {expanded && (
            <div className="p-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ADVANCED_CAPABILITIES.map((cap) => (
                <div
                  key={cap.title}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-1.5"
                >
                  <p className="text-xs font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F47A16] shrink-0" aria-hidden="true" />
                    {cap.title}
                  </p>
                  <p className="text-xs text-white/70 leading-relaxed">{cap.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
