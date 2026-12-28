import React from 'react';
import { MapPin, Users, Layers, Globe } from 'lucide-react';
import { Reveal } from './Reveal';

export const TargetCustomerSection: React.FC = () => {
  return (
    <section className="bg-[#FAF8F5] py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="max-w-3xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Target Customer &amp; Launch Beachhead
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12141A]">
              Built for contractors managing changing project requirements.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Initial launch focus: <strong className="text-slate-900">Delhi NCR, India</strong> — serving independent contractors managing approximately <strong className="text-slate-900">3–20 workers</strong> across residential and small commercial projects.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Beachhead & Primary Segments */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-full">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  Initial Focus: Delhi NCR
                </span>
                <Users className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-[#12141A]">
                Primary Segments (3–20 Workers)
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-4">
                <li>Residential renovation contractors</li>
                <li>Interior contractors</li>
                <li>Electrical contractors</li>
                <li>False-ceiling contractors</li>
              </ul>
            </div>

            {/* Next Expansion */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Next Expansion (India)
                </span>
                <Layers className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-[#12141A]">
                Adjacent Trade Contractors
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-4">
                <li>Plumbing contractors</li>
                <li>Painting contractors</li>
                <li>Waterproofing specialists</li>
                <li>Small commercial fit-out contractors</li>
              </ul>
            </div>

            {/* Later Possibility */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Later Possibility
                </span>
                <Globe className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-[#12141A]">
                Mid-Size Gulf Contractors
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Firms requiring multi-stakeholder approval routes (Consultant → PM → Client), formal claim notice trackers, and Arabic–English bilingual support.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
