import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Reveal } from './Reveal';

export const PrototypeNotice: React.FC = () => {
  return (
    <section className="bg-slate-50 py-12 sm:py-16 border-b border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-6 sm:p-8 shadow-xs space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-950">
                This is a prototype
              </h2>
            </div>

            <p className="text-sm sm:text-base text-amber-900 leading-relaxed">
              ClaimGuard is an early working prototype built to test the idea with real contractors. It is not a final product. Demo projects and amounts are sample data. Readiness scores measure documentation completeness only; they do not guarantee payment or legal enforceability. AI suggestions must always be reviewed and confirmed by the contractor.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
