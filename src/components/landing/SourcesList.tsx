import React from 'react';
import { ExternalLink } from 'lucide-react';
import { LANDING_SOURCES } from '@/data/landing-stats';
import { Reveal } from './Reveal';

export const SourcesList: React.FC = () => {
  return (
    <section
      id="sources"
      className="bg-white py-16 sm:py-20 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="max-w-3xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Sources &amp; Citations
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Published studies and industry surveys
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Figures are from published studies and surveys. Some are global or MSME-wide and are labelled as such. ClaimGuard has not yet validated its own impact; pilot results are pending.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LANDING_SOURCES.map((source, idx) => (
              <li
                key={source.id}
                id={source.id}
                className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between gap-3 scroll-mt-24 target:ring-2 target:ring-brand-500"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      [{idx + 1}]
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {source.scopeNote}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {source.name}
                  </h3>
                  <p className="text-xs text-slate-600">{source.title}</p>
                </div>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded w-fit"
                >
                  View source
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
};
