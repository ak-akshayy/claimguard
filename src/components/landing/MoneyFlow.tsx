import React from 'react';
import { ArrowRight, ArrowDown, AlertCircle } from 'lucide-react';
import { Reveal } from './Reveal';

const STORY_STEPS = [
  { step: '1', label: 'Client requests extra work', detail: 'Verbal or WhatsApp message on site', tone: 'neutral' },
  { step: '2', label: 'Contractor agrees informally', detail: 'Says "yes" to keep work moving', tone: 'neutral' },
  { step: '3', label: 'Work starts without clear pricing or approval', detail: 'No written rate or sign-off locked', tone: 'warn' },
  { step: '4', label: 'Additional charges are disputed during billing', detail: '"I thought this was included"', tone: 'danger' },
] as const;

export const MoneyFlow: React.FC = () => {
  return (
    <section id="problem" className="bg-white py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              The Real Problem on Site
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              How everyday site requests turn into billing disputes
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Missing approval, unclear scope, and scattered evidence (WhatsApp chats, verbal notes, unlabelled photos) create commercial risk at final billing.
            </p>
          </div>
        </Reveal>

        {/* Visual Story Flow */}
        <Reveal delayMs={60}>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 lg:gap-2">
            {STORY_STEPS.map((item, index) => {
              const style =
                item.tone === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : item.tone === 'warn'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-900';

              return (
                <React.Fragment key={item.step}>
                  <div className={`flex-1 rounded-2xl border p-4 shadow-2xs space-y-1 ${style}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                      Step {item.step}
                    </span>
                    <p className="text-xs sm:text-sm font-bold leading-snug">{item.label}</p>
                    <p className="text-[11px] opacity-80">{item.detail}</p>
                  </div>
                  {index < STORY_STEPS.length - 1 && (
                    <div className="flex justify-center text-slate-400 shrink-0" aria-hidden="true">
                      <ArrowDown className="w-4 h-4 lg:hidden" />
                      <ArrowRight className="w-4 h-4 hidden lg:block" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Reveal>

        {/* Realistic Indian Renovation Example (Sharma Residence) */}
        <Reveal delayMs={100}>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Example: Sharma Residence 2BHK Electrical Change
                </h3>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                Illustrative example
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Original Agreement</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">12 electrical points</strong>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">New Client Request</span>
                <strong className="text-brand-700 text-sm mt-0.5 block">+6 additional points</strong>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Original BOQ Rate</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">₹850 per point</strong>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <span className="text-slate-500 block">Proposed Extra Charge</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">₹5,100 (6 × ₹850)</strong>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Without a recorded instruction and pre-work sign-off on that ₹5,100 figure, contractors often absorb the labour and material cost when the final bill is settled.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
