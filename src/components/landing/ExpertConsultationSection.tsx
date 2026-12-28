import React from 'react';
import { ArrowRight, Briefcase } from 'lucide-react';
import { Reveal } from './Reveal';

const EXPERT_MAPPINGS = [
  {
    observation: 'Written instruction comes first',
    improvement: 'Mandatory Instruction Register (who, timestamp, channel, text, attachment) before a variation can be sent for approval.',
  },
  {
    observation: 'BOQ and drawings should be checked together',
    improvement: 'Project-level drawing and specification reference fields included alongside BOQ items during AI scope comparison.',
  },
  {
    observation: 'Pricing should be supported by contract rates',
    improvement: 'Contract-rate-first pricing with visible quantity × rate math, and clear flagging when a rate is not backed by the BOQ.',
  },
  {
    observation: 'Approvals can become delayed between multiple stakeholders',
    improvement: 'Optional Consultant → Project Manager → Client approval route with a live waiting-on tracker and editable 28-day notice timer.',
  },
  {
    observation: 'Human decision-making must remain in control',
    improvement: '"AI suggestion, human decision" labelling on every AI output and a required "Reviewed and confirmed by [name]" step before sending.',
  },
];

export const ExpertConsultationSection: React.FC = () => {
  return (
    <section className="bg-[#FAF8F5] py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                Industry Expert Consultation
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12141A]">
                Built around real construction workflows.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Informed by a product review with one experienced Owner&apos;s Representative based in Dubai.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 self-start md:self-auto">
              <Briefcase className="w-3.5 h-3.5 text-brand-600" aria-hidden="true" />
              Single expert consultation — not a customer testimonial or Indian demand proof
            </span>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-200 overflow-hidden shadow-xs">
            <div className="hidden md:grid md:grid-cols-12 bg-[#12141A] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-3">
              <div className="col-span-5">Expert Observation</div>
              <div className="col-span-7">VaryTrail Product Improvement Implemented</div>
            </div>
            {EXPERT_MAPPINGS.map((row) => (
              <div
                key={row.observation}
                className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center text-xs sm:text-sm"
              >
                <div className="md:col-span-5 font-bold text-[#12141A] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" aria-hidden="true" />
                  <span>{row.observation}</span>
                </div>
                <div className="md:col-span-7 text-slate-600 flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-brand-600 shrink-0 mt-0.5 hidden md:block" aria-hidden="true" />
                  <span>{row.improvement}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
