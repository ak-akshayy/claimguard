import React from 'react';
import { ArrowRight, ArrowDown, AlertTriangle, Calculator } from 'lucide-react';
import { Reveal } from './Reveal';

const PROBLEM_STAGES = [
  {
    number: '01',
    stage: 'CLIENT REQUEST',
    quote: '"Bhaiya, drawing room mein six extra spotlights aur laga dena."',
    detail: 'Arrives casually on site or via WhatsApp while work is already underway.',
    tone: 'neutral',
  },
  {
    number: '02',
    stage: 'INFORMAL AGREEMENT',
    quote: 'Verbal "yes" to keep the project moving.',
    detail: 'The contractor agrees, but scope, price and approval are not properly recorded.',
    tone: 'neutral',
  },
  {
    number: '03',
    stage: 'WORK COMPLETED',
    quote: 'Work is executed on site.',
    detail: 'Labour and materials are used, while records remain scattered across messages, notes and photographs.',
    tone: 'warn',
  },
  {
    number: '04',
    stage: 'FINAL BILLING DISPUTE',
    quote: '"This was already included in the quotation." • "I never approved this additional amount."',
    detail: 'Without a dated record tied to the original agreement, the extra charge is challenged.',
    tone: 'danger',
  },
] as const;

const THREE_PROBLEMS = [
  {
    title: 'Scope confusion',
    description:
      'Neither side can quickly verify whether the requested item was inside the original BOQ or genuinely extra.',
  },
  {
    title: 'Financial uncertainty',
    description:
      'Work starts before quantities and contract rates are confirmed, leaving both contractor and client guessing the final cost.',
  },
  {
    title: 'Evidence gaps',
    description:
      'Instructions, site photos and approvals sit across different chats, making billing conversations slow and adversarial.',
  },
];

export const MoneyFlow: React.FC = () => {
  return (
    <section id="problem" className="bg-[#FAF8F5] py-16 sm:py-24 border-b border-slate-200/80 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <Reveal>
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Why Extra Work Causes Friction
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#12141A]">
              The work changes. The paperwork falls behind.
            </h2>
          </div>
        </Reveal>

        {/* 4 Storytelling Stages */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
            {PROBLEM_STAGES.map((item, idx) => {
              const cardStyle =
                item.tone === 'danger'
                  ? 'bg-rose-50/90 border-rose-200 text-rose-950'
                  : item.tone === 'warn'
                    ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                    : 'bg-white border-slate-200 text-slate-900';

              return (
                <React.Fragment key={item.number}>
                  <div className={`lg:col-span-2 rounded-2xl border p-5 flex flex-col justify-between gap-3 ${cardStyle}`}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                          {item.number} • {item.stage}
                        </span>
                      </div>
                      <p className="text-sm font-bold leading-snug">{item.quote}</p>
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed">{item.detail}</p>
                  </div>

                  {idx < PROBLEM_STAGES.length - 1 && (
                    <div className="flex items-center justify-center text-slate-400" aria-hidden="true">
                      <ArrowDown className="w-4 h-4 lg:hidden" />
                      <ArrowRight className="w-4 h-4 hidden lg:block" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Reveal>

        {/* Three Core Problems */}
        <Reveal delayMs={90}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {THREE_PROBLEMS.map((prob) => (
              <div
                key={prob.title}
                className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-2"
              >
                <h3 className="font-display text-base font-bold text-[#12141A] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  {prob.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {prob.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Commercial Impact Card (Transparent Calculation) */}
        <Reveal delayMs={120}>
          <div className="rounded-2xl bg-[#12141A] text-white border border-white/10 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-brand-400" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-400">
                  Commercial Impact Example
                </span>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/15">
                Proposed variation value (not guaranteed income)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                <span className="text-slate-400 block">Original BOQ</span>
                <strong className="text-sm sm:text-base font-bold text-white mt-0.5 block">12 points</strong>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                <span className="text-slate-400 block">Additional Request</span>
                <strong className="text-sm sm:text-base font-bold text-brand-400 mt-0.5 block">6 spotlights</strong>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                <span className="text-slate-400 block">Contract Rate</span>
                <strong className="text-sm sm:text-base font-bold text-white mt-0.5 block">₹850 / point</strong>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                <span className="text-slate-400 block">Proposed Variation</span>
                <strong className="text-sm sm:text-base font-bold text-white mt-0.5 block">6 × ₹850 = ₹5,100</strong>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              This <strong className="text-white">₹5,100</strong> figure is a transparent proposed variation value calculated from the existing contract rate—not guaranteed income or money recovered. Writing it down early lets both sides agree before the work is built.
            </p>
          </div>
        </Reveal>

        {/* Closing Statement */}
        <Reveal delayMs={140}>
          <p className="font-display text-lg sm:text-2xl font-bold text-[#12141A] text-center max-w-3xl mx-auto leading-snug pt-2">
            &ldquo;The real problem isn&apos;t that project requirements change. It&apos;s that the record of those changes gets lost.&rdquo;
          </p>
        </Reveal>
      </div>
    </section>
  );
};
