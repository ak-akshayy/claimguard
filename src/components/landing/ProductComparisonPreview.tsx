'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  ChevronDown,
  FileSpreadsheet,
  MessageSquarePlus,
  Scale,
  BadgeCheck,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

type DemoRequestKey = 'spotlights' | 'ceiling';
type ContractMode = 'remeasurable' | 'lump_sum';
type StepId = 1 | 2 | 3 | 4 | 5;

export const ProductComparisonPreview: React.FC = () => {
  const [selectedRequest, setSelectedRequest] = useState<DemoRequestKey>('spotlights');
  const [contractMode, setContractMode] = useState<ContractMode>('remeasurable');
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<StepId>(3);

  const isSpotlights = selectedRequest === 'spotlights';

  return (
    <section
      id="product"
      className="bg-[#FAF5EE] text-[#171717] py-16 sm:py-24 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                  SEE VARYTRAIL IN ACTION
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#171717]">
                Know What&apos;s <span className="text-[#F47A16]">Actually Extra.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#77736F] leading-relaxed">
                Interactive sample using <strong className="text-[#171717]">Sharma Residence — 2BHK Renovation</strong>. Switch between requests or contract types to see how VaryTrail checks the agreement first.
              </p>
            </div>

            {/* Interactive Contract Type Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#EDE3D7] shadow-2xs self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setContractMode('remeasurable')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  contractMode === 'remeasurable'
                    ? 'bg-[#171717] text-white'
                    : 'text-[#77736F] hover:text-[#171717]'
                }`}
              >
                Remeasurable BOQ
              </button>
              <button
                type="button"
                onClick={() => setContractMode('lump_sum')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  contractMode === 'lump_sum'
                    ? 'bg-[#171717] text-white'
                    : 'text-[#77736F] hover:text-[#171717]'
                }`}
              >
                Lump Sum
              </button>
            </div>
          </div>
        </Reveal>

        {/* Request Selector Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedRequest('spotlights')}
            className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all ${
              isSpotlights
                ? 'bg-[#F47A16] text-white border-[#F47A16] shadow-sm'
                : 'bg-white text-[#171717] border-[#EDE3D7] hover:border-[#F47A16]/50'
            }`}
          >
            Request 1: Add 6 additional spotlights
          </button>

          <button
            type="button"
            onClick={() => setSelectedRequest('ceiling')}
            className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all ${
              !isSpotlights
                ? 'bg-[#F47A16] text-white border-[#F47A16] shadow-sm'
                : 'bg-white text-[#171717] border-[#EDE3D7] hover:border-[#F47A16]/50'
            }`}
          >
            Request 2: False ceiling extension
          </button>
        </div>

        {/* 3-Column Visual Comparison: ORIGINAL BOQ -> NEW REQUEST -> VARYTRAIL RESULT */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch perspective-scene">
            {/* 1. ORIGINAL BOQ */}
            <div className="lg:col-span-4 rounded-3xl bg-white border border-[#EDE3D7] p-6 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#77736F]">
                    01 • ORIGINAL BOQ
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF5EE] border border-[#EDE3D7] text-[#77736F]">
                    Agreed Baseline
                  </span>
                </div>

                {isSpotlights ? (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-[#171717]">
                      Electrical Points
                    </h3>
                    <div className="rounded-2xl bg-[#FAF5EE] border border-[#EDE3D7] p-4 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#77736F]">Original Agreement</span>
                        <strong className="text-[#171717]">12 electrical points</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#77736F]">Contract Rate</span>
                        <strong className="text-[#171717]">₹850 per point</strong>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#EDE3D7]">
                        <span className="text-[#77736F]">Baseline Total</span>
                        <strong className="text-[#171717]">₹10,200</strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-[#171717]">
                      False Ceiling
                    </h3>
                    <div className="rounded-2xl bg-[#FAF5EE] border border-[#EDE3D7] p-4 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#77736F]">Original Agreement</span>
                        <strong className="text-[#171717]">400 sq. ft. gypsum</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#77736F]">Contract Rate</span>
                        <strong className="text-[#171717]">₹95 / sq. ft.</strong>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#EDE3D7]">
                        <span className="text-[#77736F]">Baseline Total</span>
                        <strong className="text-[#171717]">₹38,000</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#77736F]">
                Contract mode: <strong className="text-[#171717]">{contractMode === 'lump_sum' ? 'Lump Sum' : 'Remeasurable BOQ'}</strong>
              </p>
            </div>

            {/* 2. NEW REQUEST */}
            <div className="lg:col-span-4 rounded-3xl bg-white border border-[#EDE3D7] p-6 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F47A16]">
                    02 • NEW REQUEST
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#F47A16]" aria-hidden="true" />
                </div>

                <div className="relative h-28 rounded-2xl overflow-hidden border border-[#EDE3D7]">
                  <Image
                    src={LANDING_ASSETS.renovationInterior.src}
                    alt={LANDING_ASSETS.renovationInterior.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736F]">
                    Client Instruction
                  </p>
                  <p className="text-base font-extrabold text-[#171717] mt-1">
                    {isSpotlights
                      ? '"Add 6 additional spotlights in the drawing room."'
                      : '"Extend the false ceiling toward the dining passage."'}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#77736F]">
                Logged with sender, date/time, channel &amp; site photo.
              </p>
            </div>

            {/* 3. VARYTRAIL RESULT */}
            <div className="lg:col-span-4 float-card-3d rounded-3xl bg-[#171717] text-white p-6 shadow-xl flex flex-col justify-between gap-4 border border-white/10">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F47A16]">
                    03 • VARYTRAIL RESULT
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-white/80">
                    AI suggestion, human decision
                  </span>
                </div>

                {isSpotlights ? (
                  contractMode === 'remeasurable' ? (
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F47A16]/20 border border-[#F47A16]/40 text-[#ff8a4c] text-xs font-bold">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        Potential Additional Work
                      </div>

                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2 text-xs">
                        <div className="flex justify-between text-white/75">
                          <span>Matched BOQ Rate</span>
                          <strong className="text-white">₹850 / point</strong>
                        </div>
                        <div className="flex justify-between text-white/75">
                          <span>Calculation</span>
                          <strong className="text-white">6 × ₹850 = ₹5,100</strong>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-white/10 text-sm">
                          <span className="text-white/80">Proposed Impact</span>
                          <strong className="text-[#F47A16] font-extrabold">₹5,100</strong>
                        </div>
                      </div>

                      <p className="text-xs text-white/75">
                        Status: <strong className="text-white">Pending Contractor Review</strong>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Needs Clarification (Lump Sum)
                      </div>
                      <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                        In Lump Sum contracts, extra lighting points are checked against lighting drawings &amp; specs before pricing as additional work.
                      </p>
                      <p className="text-xs text-white/75">
                        Status: <strong className="text-white">Pending Contractor Review</strong>
                      </p>
                    </div>
                  )
                ) : (
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Needs Clarification
                    </div>
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5 text-xs">
                      <p className="text-white/70">Reason:</p>
                      <p className="font-bold text-white text-sm">
                        Additional quantity must be confirmed.
                      </p>
                      <p className="text-white/70 pt-1">
                        VaryTrail never invents missing sq. ft. measurements. Once measured, it applies the ₹95/sq. ft. BOQ rate.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-[11px] text-white/70">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F47A16] shrink-0" aria-hidden="true" />
                <span>Contractor confirms every figure before sending to client.</span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Expandable 5-Step Interactive Walkthrough (keeps advanced controls accessible without clutter) */}
        <div className="rounded-3xl bg-white border border-[#EDE3D7] overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setWalkthroughOpen((prev) => !prev)}
            aria-expanded={walkthroughOpen}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF5EE]/60 transition-colors"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#F47A16]">
                Interactive 5-Step Walkthrough
              </p>
              <p className="text-sm font-bold text-[#171717] mt-0.5">
                Explore Agreement, Instruction, Comparison, Approval &amp; Completion Evidence
              </p>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-[#77736F] shrink-0 transition-transform ${
                walkthroughOpen ? 'rotate-180 text-[#F47A16]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {walkthroughOpen && (
            <div className="p-5 sm:p-6 border-t border-[#EDE3D7] space-y-5 bg-[#FAF5EE]/40">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 1, label: '01 Agreement', icon: FileSpreadsheet },
                    { id: 2, label: '02 Instruction', icon: MessageSquarePlus },
                    { id: 3, label: '03 Compare & Price', icon: Scale },
                    { id: 4, label: '04 Client Approval', icon: BadgeCheck },
                    { id: 5, label: '05 Completion', icon: FileCheck2 },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveStep(tab.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                        activeStep === tab.id
                          ? 'bg-[#171717] text-white border-[#171717]'
                          : 'bg-white text-[#171717] border-[#EDE3D7] hover:border-[#F47A16]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-white border border-[#EDE3D7] p-5 text-xs sm:text-sm text-[#77736F] space-y-2">
                {activeStep === 1 && (
                  <p>
                    <strong className="text-[#171717]">Original BOQ Baseline:</strong> 12 electrical points @ ₹850, 400 sq. ft. false ceiling @ ₹95, and 1,200 sq. ft. wall painting @ ₹18.
                  </p>
                )}
                {activeStep === 2 && (
                  <p>
                    <strong className="text-[#171717]">Written Instruction Recorded:</strong> Client message logged with sender, date/time, WhatsApp channel, and site ceiling photo.
                  </p>
                )}
                {activeStep === 3 && (
                  <p>
                    <strong className="text-[#171717]">Contract-Aware Comparison:</strong> 6 spotlights matched to electrical points (6 × ₹850 = ₹5,100). False ceiling extension flagged as Needs Clarification until exact sq. ft. is measured.
                  </p>
                )}
                {activeStep === 4 && (
                  <p>
                    <strong className="text-[#171717]">Version-Locked Approval (v1):</strong> Client reviews the 7-day portal link and approves. Any future price edit creates v2 requiring fresh approval.
                  </p>
                )}
                {activeStep === 5 && (
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong className="text-[#171717]">Evidence-to-Claim PDF Pack:</strong> Connects instruction record, BOQ reference, approved v1, before/after photos, completion date, and final amount.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
