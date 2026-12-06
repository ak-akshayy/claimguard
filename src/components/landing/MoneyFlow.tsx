import React from 'react';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { Reveal } from './Reveal';

const FLOW_STEPS = [
  { label: 'WhatsApp request', tone: 'neutral' },
  { label: 'Verbal yes', tone: 'neutral' },
  { label: 'Work done', tone: 'neutral' },
  { label: 'Final bill', tone: 'neutral' },
  { label: "'I never approved this'", tone: 'warn' },
  { label: 'Payment stuck', tone: 'danger' },
] as const;

export const MoneyFlow: React.FC = () => {
  return (
    <section className="bg-white py-16 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Where the money goes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              How an informal &ldquo;yes&rdquo; turns into an unpaid bill
            </h2>
          </div>
        </Reveal>

        {/* Flow: Vertical on mobile, Horizontal on lg+ */}
        <Reveal delayMs={60}>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 lg:gap-2">
            {FLOW_STEPS.map((step, index) => {
              const style =
                step.tone === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-900 font-bold'
                  : step.tone === 'warn'
                  ? 'bg-amber-50 border-amber-200 text-amber-900 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-800 font-medium';

              return (
                <React.Fragment key={step.label}>
                  <div
                    className={`flex-1 rounded-2xl border px-4 py-3.5 text-center text-xs sm:text-sm shadow-2xs ${style}`}
                  >
                    {step.label}
                  </div>
                  {index < FLOW_STEPS.length - 1 && (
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

        {/* Illustrative Example Box */}
        <Reveal delayMs={100}>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
              <strong className="text-slate-900">Example:</strong> Rs 25,000 of extra electrical and false-ceiling work with no written approval can mean Rs 25,000 of unrecovered revenue, plus the material and labour already paid.
            </p>
            <span className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 self-start sm:self-center shrink-0">
              Illustrative example, not a study result.
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
