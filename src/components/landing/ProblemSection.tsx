import React from 'react';
import Image from 'next/image';
import {
  MessageSquare,
  FileSpreadsheet,
  FileText,
  Images,
  CheckCircle2,
  ClipboardList,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { LANDING_ASSETS } from '@/lib/landing-assets';
import { Reveal } from './Reveal';

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="problem"
      className="relative bg-[#FAF5EE] text-[#171717] py-16 sm:py-24 overflow-hidden scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Problem Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                    THE PROBLEM
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#171717]">
                  Projects Change.
                  <br />
                  Records Get <span className="text-[#F47A16]">Scattered.</span>
                </h2>

                <p className="text-base sm:text-lg text-[#77736F] leading-relaxed">
                  Site instructions, BOQs, revised prices and photographs live in different places.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { icon: ClipboardList, label: 'Verbal Requests' },
                  { icon: Smartphone, label: 'WhatsApp Messages' },
                  { icon: Wrench, label: 'On-Site Changes' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white border border-[#EDE3D7] p-3.5 text-center space-y-2 shadow-2xs"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#FFF3E8] text-[#F47A16] flex items-center justify-center mx-auto">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <p className="text-xs font-bold text-[#171717] leading-snug">{item.label}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>

          {/* Right Photographic Scene with Subtle 3D Floating Document Chips */}
          <div className="lg:col-span-7 perspective-scene">
            <Reveal delayMs={100}>
              <div className="relative rounded-3xl overflow-hidden border border-[#EDE3D7] shadow-xl bg-[#EDE3D7]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={LANDING_ASSETS.problemSite.src}
                    alt={LANDING_ASSETS.problemSite.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#171717]/40 via-transparent to-transparent"
                  />
                </div>

                {/* Desktop Floating Scattered Record Chips */}
                <div className="hidden sm:block">
                  <div className="float-card-3d absolute top-4 left-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EDE3D7] px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#171717]">WhatsApp instructions</p>
                      <p className="text-[10px] text-[#77736F]">Buried in site chats</p>
                    </div>
                  </div>

                  <div className="float-card-3d absolute top-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EDE3D7] px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#171717]">Original BOQ PDF</p>
                      <p className="text-[10px] text-[#77736F]">Separate email thread</p>
                    </div>
                  </div>

                  <div className="float-card-3d absolute bottom-4 left-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EDE3D7] px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#FFF3E8] text-[#F47A16] flex items-center justify-center">
                      <Images className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#171717]">Site photographs</p>
                      <p className="text-[10px] text-[#77736F]">Unlabelled in phone gallery</p>
                    </div>
                  </div>

                  <div className="float-card-3d absolute bottom-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EDE3D7] px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#171717]">Revised Excel rates</p>
                      <p className="text-[10px] text-[#77736F]">Updated only at final bill</p>
                    </div>
                  </div>
                </div>

                {/* Mobile Clean Grid of Scattered Records */}
                <div className="sm:hidden grid grid-cols-2 gap-2 p-3 bg-white border-t border-[#EDE3D7]">
                  {[
                    'WhatsApp instructions',
                    'Original BOQ PDF',
                    'Revised Excel rates',
                    'Site photographs',
                  ].map((label) => (
                    <div
                      key={label}
                      className="rounded-xl bg-[#FAF5EE] border border-[#EDE3D7] px-3 py-2 text-[11px] font-semibold text-[#171717]"
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Bottom Clarity Strip */}
        <Reveal delayMs={140}>
          <div className="rounded-3xl bg-white border border-[#EDE3D7] px-6 py-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-sm sm:text-base font-extrabold text-[#171717]">
              One project. Too many scattered records.
            </p>
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#77736F]">
              <CheckCircle2 className="w-4 h-4 text-[#F47A16] shrink-0" aria-hidden="true" />
              VaryTrail brings every change into one connected record.
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
