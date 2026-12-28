import React from 'react';
import { ExternalLink } from 'lucide-react';
import { LANDING_SOURCES } from '@/data/landing-stats';
import { Reveal } from './Reveal';

export const SourcesList: React.FC = () => {
  return (
    <section
      id="sources"
      className="bg-white py-12 sm:py-16 border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <Reveal>
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Sources &amp; Citations
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Primary research reference
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              VaryTrail has not yet validated its own commercial impact; field interviews and a 5-contractor pilot are planned next.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <ol className="space-y-3">
            {LANDING_SOURCES.map((source, idx) => (
              <li
                key={source.id}
                id={source.id}
                className="rounded-2xl bg-[#FAF8F5] border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 scroll-mt-24 target:ring-2 target:ring-brand-500"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500">[{idx + 1}]</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {source.scopeNote}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{source.name}</h3>
                  <p className="text-xs text-slate-600">{source.title}</p>
                </div>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 shrink-0"
                >
                  View study on Springer
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
};
