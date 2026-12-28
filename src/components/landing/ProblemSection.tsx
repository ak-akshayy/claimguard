import React from 'react';
import { PROBLEM_STATS } from '@/data/landing-stats';
import { StatCard } from './StatCard';
import { Reveal } from './Reveal';

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="research"
      className="bg-navy-950 text-white py-14 sm:py-20 border-b border-white/10 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <Reveal>
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-400">
              Research &amp; Context
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Why undocumented scope changes cause payment friction
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Published construction research highlights scope changes and missing documentation as primary drivers of project conflict. Study populations and geographical limits are noted below.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROBLEM_STATS.map((stat) => (
              <StatCard key={stat.sourceId} stat={stat} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
