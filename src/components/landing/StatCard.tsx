import React from 'react';
import { ProblemStat } from '@/data/landing-stats';

interface StatCardProps {
  stat: ProblemStat;
}

export const StatCard: React.FC<StatCardProps> = ({ stat }) => {
  return (
    <article className="rounded-2xl bg-navy-900/80 border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-brand-500/40 transition-colors">
      <div className="space-y-2.5">
        <p className="font-display text-3xl sm:text-4xl font-extrabold text-brand-400 tracking-tight">
          {stat.number}
        </p>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {stat.label}
        </h3>
        <p className="text-sm text-slate-200 leading-relaxed">
          {stat.description}
        </p>
        <p className="text-[11px] text-slate-400 italic">
          {stat.populationLimit}
        </p>
      </div>

      <div className="pt-3 border-t border-white/10">
        <a
          href={`#${stat.sourceId}`}
          className="text-[11px] font-medium text-slate-400 hover:text-brand-300 underline underline-offset-2 decoration-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded transition-colors"
        >
          Source: {stat.sourceName}
        </a>
      </div>
    </article>
  );
};
