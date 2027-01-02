'use client';

import React, { useState } from 'react';
import {
  ClipboardCheck,
  Calculator,
  UserCheck,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { Reveal } from './Reveal';

const INSIGHTS = [
  {
    icon: ClipboardCheck,
    title: 'Written instructions first.',
    detail: 'Record who instructed the extra work, channel, date, and site photo before pricing.',
  },
  {
    icon: Calculator,
    title: 'Contract rates before estimates.',
    detail: 'Check BOQ, drawings, and specifications first instead of guessing new rates.',
  },
  {
    icon: UserCheck,
    title: 'Human approval before execution.',
    detail: 'Keep a human decision-maker in control of every rate and client approval.',
  },
];

export const ExpertConsultationSection: React.FC = () => {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <section className="bg-white text-[#171717] py-16 sm:py-24 border-t border-[#EDE3D7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                INDUSTRY CONSULTATION &amp; TRUST
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171717]">
              Designed Around Real Construction Workflows.
            </h2>
            <p className="text-sm sm:text-base text-[#77736F] leading-relaxed">
              Product improvements informed by an industry consultation with an experienced Dubai-based Owner&apos;s Representative.
            </p>
          </div>
        </Reveal>

        {/* Three Concise Insights */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
            {INSIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-[#FAF5EE] border border-[#EDE3D7] p-6 space-y-3"
                >
                  <span className="w-10 h-10 rounded-2xl bg-white border border-[#EDE3D7] text-[#F47A16] flex items-center justify-center shadow-2xs">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#171717]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#77736F] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>

        <p className="text-xs text-[#77736F]">
          Note: This reflects one industry consultation used to refine workflow discipline — not a customer testimonial, endorsement, or proof of Indian market demand.
        </p>

        {/* Expandable Research & Prototype Transparency Drawer */}
        <div className="rounded-3xl bg-[#FAF5EE] border border-[#EDE3D7] overflow-hidden">
          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            aria-expanded={detailsOpen}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#EDE3D7]/40 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#F47A16] shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-bold text-[#171717]">
                Prototype Transparency, Research Source &amp; Validation Status
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#77736F] shrink-0 transition-transform ${
                detailsOpen ? 'rotate-180 text-[#F47A16]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {detailsOpen && (
            <div className="p-6 border-t border-[#EDE3D7] grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm text-[#77736F]">
              <div className="space-y-2">
                <p className="font-bold text-[#171717]">Prototype &amp; Scoring Disclaimer</p>
                <p className="leading-relaxed">
                  VaryTrail is an early working prototype. Sample projects (Sharma Residence 2BHK and Palm Jumeirah Villa Fit-Out) are illustrative. Readiness scores measure documentation completeness only and do not guarantee payment or legal enforceability.
                </p>
                <p className="leading-relaxed">
                  <strong className="text-[#171717]">Verified Milestone:</strong> IIT Roorkee E-Summit&apos;27 IDEASTORM Round 1 selection. Planned next: 15 Indian contractor interviews and a 5-contractor pilot.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-[#171717]">Published Research Reference</p>
                <p className="leading-relaxed">
                  In a 2021 Indian building-project conflict study (<em>Journal of The Institution of Engineers (India): Series A</em>), nine leading factors — including frequent scope changes and delayed progress payments — collectively accounted for 80% of identified conflict occurrence.
                </p>
                <a
                  href="https://doi.org/10.1007/s40030-021-00551-y"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#F47A16] hover:text-[#ea580c]"
                >
                  Read Springer IEI (2021) Study
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
