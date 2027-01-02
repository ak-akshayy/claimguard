import React from 'react';
import {
  FileSpreadsheet,
  MessageSquarePlus,
  Scale,
  BadgeCheck,
  ArrowRight,
  Info,
} from 'lucide-react';
import { Reveal } from './Reveal';

const WORKFLOW_STEPS = [
  {
    num: '01',
    tag: 'UPLOAD',
    title: 'Upload original agreement',
    description: 'Upload the original BOQ, quotation and drawings.',
    preview: 'BOQ + Drawings + Specs baseline',
    icon: FileSpreadsheet,
  },
  {
    num: '02',
    tag: 'RECORD',
    title: 'Record the instruction',
    description: "Capture the client's instruction and supporting evidence.",
    preview: 'Who, channel, timestamp & photo',
    icon: MessageSquarePlus,
  },
  {
    num: '03',
    tag: 'COMPARE & PRICE',
    title: 'Compare scope & price',
    description: 'Check the original scope and calculate the proposed impact using contract rates.',
    preview: '6 × ₹850 = ₹5,100 (confirmed)',
    icon: Scale,
  },
  {
    num: '04',
    tag: 'GET APPROVAL',
    title: 'Obtain & lock approval',
    description: 'Share the variation with the client and preserve their decision.',
    preview: 'Version-locked 7-day approval link',
    icon: BadgeCheck,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how"
      className="bg-[#EDE3D7]/60 text-[#171717] py-16 sm:py-24 border-y border-[#EDE3D7] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#F47A16] rounded-full" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#77736F]">
                  THE VARYTRAIL WORKFLOW
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171717]">
                From Site Request to Approved Variation.
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EDE3D7] px-4 py-2 text-xs font-semibold text-[#77736F] self-start md:self-auto">
              <Info className="w-3.5 h-3.5 text-[#F47A16] shrink-0" aria-hidden="true" />
              <span>Instruction Recorded ≠ Client Approval</span>
            </div>
          </div>
        </Reveal>

        {/* Horizontal 4-Stage Connected Sequence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {WORKFLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.num} delayMs={idx * 70}>
                <div className="relative h-full rounded-3xl bg-white border border-[#EDE3D7] p-6 shadow-sm hover:shadow-md hover:border-[#F47A16]/40 transition-all flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#F47A16] bg-[#FFF3E8] px-3 py-1 rounded-full">
                        {step.num} — {step.tag}
                      </span>
                      <span className="w-9 h-9 rounded-xl bg-[#FAF5EE] border border-[#EDE3D7] flex items-center justify-center text-[#171717]">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#171717]">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#77736F] mt-1.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EDE3D7] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#171717]">
                    <span>{step.preview}</span>
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-[#F47A16] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
