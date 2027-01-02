import React from 'react';
import Image from 'next/image';
import {
  FileText,
  RefreshCw,
  IndianRupee,
  ShieldCheck,
  Camera,
  CheckCircle2,
  Check,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

const CONNECTED_ITEMS = [
  { icon: FileText, label: 'Original BOQ & Agreement' },
  { icon: RefreshCw, label: 'Change Requests & Comparisons' },
  { icon: IndianRupee, label: 'Calculated Cost & Variation Orders' },
  { icon: ShieldCheck, label: 'Client Approvals & Evidence' },
  { icon: Camera, label: 'Completion Photos & Final Claim' },
];

const TIMELINE_STEPS = ['BOQ', 'Changes', 'Approval', 'Execution', 'Billing'];

export const ConnectedRecordSection: React.FC = () => {
  return (
    <section className="relative bg-white text-[#171717] py-16 sm:py-24 overflow-hidden border-t border-[#EDE3D7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Narrative (Photo 5) */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                    ONE CONNECTED RECORD
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#171717]">
                  Keep everything in one place.{' '}
                  <span className="text-[#F47A16] underline decoration-[#F47A16]/70 underline-offset-4">
                    From start to finish.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-[#77736F] leading-relaxed">
                  Track your project with complete transparency — no more scattered files.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={70}>
              <div className="space-y-2.5">
                {CONNECTED_ITEMS.map((item) => {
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

          {/* Right Workspace Screen Frame (Photo 5) */}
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

                <div className="relative z-10 float-card-3d rounded-3xl bg-white border-4 border-[#171717] shadow-2xl overflow-hidden">
                  <div className="bg-[#171717] text-white px-5 py-3 flex items-center justify-between gap-3">
                    <Image
                      src="/varytrail-logo.png"
                      alt="VaryTrail"
                      width={104}
                      height={28}
                      className="h-6 w-auto object-contain"
                    />
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-white/80">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F47A16] text-white">
                        Your Projects (3)
                      </span>
                      <span className="hidden sm:inline">Needs Attention</span>
                      <span className="hidden sm:inline">Variations (5)</span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3 bg-[#FAF5EE]/60">
                    {/* Row 1 */}
                    <div className="rounded-2xl bg-white border border-[#EDE3D7] p-3.5 sm:p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#EDE3D7] shrink-0">
                            <Image
                              src={LANDING_ASSETS.renovationInterior.src}
                              alt="Palm Jumeirah Villa Fit-Out, Dubai"
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                              Palm Jumeirah Villa Fit-Out, Dubai
                            </p>
                            <p className="text-[11px] text-[#77736F] flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              3 changes • 80% complete
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-extrabold text-[#171717]">₹38,100</p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F47A16]">
                            Review <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-1 pt-1">
                        {TIMELINE_STEPS.map((step, i) => {
                          const done = i < 4;
                          const active = i === 4;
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

                    {/* Row 2 */}
                    <div className="rounded-2xl bg-white border border-[#EDE3D7] p-3.5 sm:p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                          2BHK Renovation, Delhi
                        </p>
                        <p className="text-[11px] text-[#77736F]">
                          1 change • 45% complete
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-[#171717]">₹5,100</p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F47A16] text-white text-[10px] font-bold px-3 py-1">
                          Review <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                        </span>
                      </div>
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
