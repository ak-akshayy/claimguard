import React from 'react';
import { Reveal } from './Reveal';

const STEPS = [
  {
    number: '01',
    title: 'Upload the BOQ',
    description:
      'Upload your original quotation or BOQ PDF so ClaimGuard knows what is already covered in the base contract.',
  },
  {
    number: '02',
    title: 'Record the client request',
    description:
      'Log the WhatsApp or verbal request in Hindi, Hinglish, or English and compare it item-by-item against your BOQ.',
  },
  {
    number: '03',
    title: 'Send the approval link',
    description:
      'Confirm the quantity and rate, then share a secure 7-day approval link where the client signs off without logging in.',
  },
  {
    number: '04',
    title: 'Upload completion proof and generate the claim',
    description:
      'Add completion photos and final quantities to generate an evidence-backed variation claim PDF.',
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how"
      className="bg-white py-16 sm:py-24 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              How it works
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Four simple steps from site chat to settled claim
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="rounded-2xl bg-slate-50 border border-slate-200/90 p-6 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-navy-900 text-brand-400 font-display font-extrabold text-sm">
                    {step.number}
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
};
