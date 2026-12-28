import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Reveal } from './Reveal';

export const PrototypeNotice: React.FC = () => {
  return (
    <section className="bg-slate-50 py-12 sm:py-16 border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="rounded-2xl bg-white border border-amber-200 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  Trust, Transparency &amp; Prototype Scope
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  VaryTrail is a working prototype built for testing with Indian contractors. All sample projects and rupee amounts are illustrative. Readiness scores measure documentation completeness only—they do not guarantee payment, legal enforceability, or dispute outcomes. AI outputs are suggestions and always require human confirmation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Working in This Prototype
                </span>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  <li>BOQ upload (PDF, CSV/Excel, image) &amp; editable line-item review</li>
                  <li>Lump sum vs. Remeasurable BOQ comparison with Hinglish support</li>
                  <li>Instruction register, 28-day notice tracker &amp; 3-step approval chain</li>
                  <li>7-day client sign-off link, v1/v2 version lock &amp; Evidence Pack PDF</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <Clock className="w-4 h-4 text-slate-500" />
                  Planned for Production Pilot
                </span>
                <ul className="space-y-1 text-slate-600 list-disc pl-4">
                  <li>Automated WhatsApp Business API &amp; email notice reminders</li>
                  <li>Razorpay subscription billing (currently preview-only on /pricing)</li>
                  <li>Full Supabase schema migration for multi-step approval chains</li>
                  <li>20+ real contractor BOQ accuracy benchmarks &amp; OCR tuning</li>
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
