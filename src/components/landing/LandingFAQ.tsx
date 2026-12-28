'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Reveal } from './Reveal';

const FAQS = [
  {
    q: 'What does VaryTrail do?',
    a: 'VaryTrail helps renovation and construction contractors record extra work instructions, compare them against the original BOQ/drawings/specs, calculate proposed costs using contract rates, collect client sign-off via a 7-day link, and export an Evidence-to-Claim PDF.',
  },
  {
    q: 'Why do contractors need VaryTrail?',
    a: 'On site, extra work requests often arrive informally via WhatsApp or verbal talks and get built before scope, rate, and approval are locked. VaryTrail connects those scattered pieces into one dated commercial record before billing disputes happen.',
  },
  {
    q: 'Does VaryTrail replace WhatsApp?',
    a: 'No. Clients will keep messaging on WhatsApp. VaryTrail sits alongside WhatsApp: you log the instruction (with screenshot), confirm the rate, and share a VaryTrail approval link back to the client on WhatsApp.',
  },
  {
    q: 'Does AI make final decisions?',
    a: 'No. Every AI output is labelled "AI suggestion, human decision." Contractors can override any classification, and VaryTrail requires a human "Reviewed and confirmed by [name]" confirmation before anything can be sent for approval.',
  },
  {
    q: 'How does VaryTrail handle lump-sum contracts?',
    a: 'In a Lump Sum project, an item missing from the BOQ is never automatically classified as Potential Additional Work. VaryTrail classifies it as Needs Clarification so drawings and specifications are checked first.',
  },
  {
    q: 'Does VaryTrail guarantee payment or legal enforceability?',
    a: 'No. VaryTrail does not guarantee payment, legal enforceability, or dispute outcomes, and does not provide legal advice. Readiness scores measure documentation completeness only.',
  },
  {
    q: 'What is the current prototype status?',
    a: 'VaryTrail is an early working prototype built to validate workflows with contractors. Demo data is illustrative, and automated WhatsApp Business delivery, Razorpay billing, and the 5-contractor pilot are planned next.',
  },
];

export const LandingFAQ: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#FAF8F5] py-14 sm:py-20 border-b border-slate-200/80 scroll-mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Frequently Asked Questions
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12141A]">
              Straight answers about how VaryTrail works
            </h2>
          </div>
        </Reveal>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-bold text-[#12141A] hover:bg-slate-50/70 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-brand-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
