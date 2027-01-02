import React from 'react';
import Image from 'next/image';
import {
  FileText,
  MessageSquarePlus,
  Calculator,
  ShieldCheck,
  Camera,
  CheckCircle2,
  Check,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

const CONNECTED_RECORDS = [
  { icon: FileText, label: 'Original BOQ & Agreement' },
  { icon: MessageSquarePlus, label: 'Written Instruction' },
  { icon: Calculator, label: 'Proposed Variation' },
  { icon: ShieldCheck, label: 'Client Approval' },
  { icon: Camera, label: 'Completion Evidence' },
];

const TIMELINE_STEPS = ['BOQ', 'Changes', 'Approval', 'Execution', 'Billing'];

export const ConnectedRecordSection: React.FC = () => {
  return (
    <section className="relative bg-white text-[#171717] py-16 sm:py-24 overflow-hidden border-t border-[#EDE3D7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                    ONE CONNECTED PROJECT RECORD
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#171717]">
                  Everything Connected.
                  <br />
                  <span className="text-[#F47A16]">Nothing Lost in Chats.</span>
                </h2>

                <p className="text-sm sm:text-base text-[#77736F] leading-relaxed">
                  Track your project with complete clarity — connecting WhatsApp instructions, BOQ rates, client approvals, and completion photos in one timeline.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={70}>
              <div className="space-y-2.5">
                {CONNECTED_RECORDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-2xl bg-[#FAF5EE] border border-[#EDE3D7] px-4 py-2.5"
                    >
                      <span className="w-8 h-8 rounded-xl bg-white border border-[#EDE3D7] text-[#F47A16] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#171717]">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            <Reveal delayMs={120}>
              <div className="inline-flex items-center gap-2.5 rounded-full bg-[#FFF3E8] border border-[#fcd9bd] px-4 py-2 text-xs font-bold text-[#171717]">
                <CheckCircle2 className="w-4 h-4 text-[#F47A16] shrink-0" aria-hidden="true" />
                Build with confidence, backed by proof.
              </div>
            </Reveal>
          </div>

          {/* Right Floating Dashboard Preview over Warm Architectural Background */}
          <div className="lg:col-span-7 perspective-scene">
            <Reveal delayMs={90}>
              <div className="relative rounded-3xl overflow-hidden border border-[#EDE3D7] p-4 sm:p-7 shadow-xl bg-[#EDE3D7]">
                <Image
                  src={LANDING_ASSETS.completionSite.src}
                  alt={LANDING_ASSETS.completionSite.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover opacity-35"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#FAF5EE]/90 via-[#FAF5EE]/80 to-[#EDE3D7]/90"
                />

                {/* Floating Dashboard Frame */}
                <div className="relative z-10 float-card-3d rounded-3xl bg-white border border-[#EDE3D7] shadow-2xl overflow-hidden">
                  {/* Mock App Header */}
                  <div className="bg-[#171717] text-white px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Image
                        src="/varytrail-logo.png"
                        alt="VaryTrail"
                        width={104}
                        height={28}
                        className="h-6 w-auto object-contain"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-white/75">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F47A16] text-white">
                        Projects
                      </span>
                      <span className="hidden sm:inline px-2 py-0.5">Variations</span>
                      <span className="hidden sm:inline px-2 py-0.5">Analytics</span>
                    </div>
                  </div>

                  {/* Mock Project Timeline Rows */}
                  <div className="p-4 sm:p-5 space-y-3 bg-[#FAF5EE]/60">
                    {/* Project Row 1 */}
                    <div className="rounded-2xl bg-white border border-[#EDE3D7] p-3.5 sm:p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#EDE3D7] shrink-0">
                            <Image
                              src={LANDING_ASSETS.renovationInterior.src}
                              alt="2BHK Renovation, Delhi"
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                              Sharma Residence — 2BHK, Delhi
                            </p>
                            <p className="text-[11px] text-[#77736F] flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              Remeasurable BOQ • Sample Record
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-extrabold text-[#171717]">₹5,100</p>
                          <span className="text-[10px] font-bold text-[#F47A16]">Pending Review</span>
                        </div>
                      </div>

                      {/* 5-Stage Connected Timeline */}
                      <div className="grid grid-cols-5 gap-1 pt-1">
                        {TIMELINE_STEPS.map((step, i) => {
                          const done = i < 2;
                          const active = i === 2;
                          return (
                            <div key={step} className="text-center space-y-1">
                              <span
                                className={`mx-auto w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                                  done
                                    ? 'bg-emerald-500 text-white'
                                    : active
                                      ? 'bg-[#F47A16] text-white'
                                      : 'bg-[#EDE3D7] text-[#77736F]'
                                }`}
                              >
                                {done ? <Check className="w-3 h-3 stroke-[3]" /> : i + 1}
                              </span>
                              <span className="block text-[10px] font-semibold text-[#77736F]">
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Project Row 2 */}
                    <div className="rounded-2xl bg-white border border-[#EDE3D7] p-3.5 sm:p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                          Palm Jumeirah Villa Fit-Out, Dubai
                        </p>
                        <p className="text-[11px] text-[#77736F]">
                          3 variations • Approval Lock v1 active
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F47A16] text-white text-[11px] font-bold px-3 py-1.5 shrink-0">
                        Review <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
