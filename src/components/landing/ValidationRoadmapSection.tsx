import React from 'react';
import { CheckCircle2, Clock, Compass } from 'lucide-react';
import { Reveal } from './Reveal';

const COMPLETED_MILESTONES = [
  'Problem identified from site billing and informal change workflows',
  'Working prototype developed (BOQ upload, AI comparison, client link, Evidence PDF)',
  'Industry expert consultation completed (Owner’s Representative, Dubai)',
  'Product improvements informed by expert feedback implemented',
  "IIT Roorkee E-Summit'27 IDEASTORM Round 1 selection",
  'Business Model Canvas (BMC) submitted for the next evaluation stage',
];

const PLANNED_VALIDATION = [
  '15 Indian contractor interviews (Delhi NCR beachhead)',
  'Five-contractor live site pilot',
  'Real-world BOQ testing across 20+ messy quotations and scans',
  'Price willingness-to-pay testing across ₹499–₹3,999 tiers',
];

export const ValidationRoadmapSection: React.FC = () => {
  return (
    <section className="bg-white py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Competitive Positioning */}
        <Reveal>
          <div className="rounded-2xl bg-[#FAF8F5] border border-slate-200 p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-600">
              <Compass className="w-4 h-4" aria-hidden="true" />
              Competitive Positioning
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#12141A]">
              Focused on scope changes for independent contractors—not bloated enterprise ERP
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
              VaryTrail enters an established construction software market where enterprise ERP and site-tracking tools already exist. Rather than claiming to be the first or only variation tool, VaryTrail focuses specifically on combining <strong className="text-slate-900">agreement-first comparison, written instruction gating, contract-rate math, version-locked client approval, and completion evidence</strong> into a mobile-friendly workflow simple enough for a 3–20 worker contractor.
            </p>
          </div>
        </Reveal>

        {/* Validation & Roadmap */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                  Completed Milestones
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Verified
                </span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {COMPLETED_MILESTONES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#12141A] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-600" aria-hidden="true" />
                  Planned Field Validation
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Next Stage
                </span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                {PLANNED_VALIDATION.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
