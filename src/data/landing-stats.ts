export interface ProblemStat {
  number: string;
  label: string;
  description: string;
  populationLimit: string;
  sourceName: string;
  sourceId: string;
}

export interface SourceReference {
  id: string;
  name: string;
  title: string;
  url: string;
  scopeNote: string;
}

export const PROBLEM_STATS: ProblemStat[] = [
  {
    number: '80%',
    label: 'Combined Conflict Factors in Indian Building Projects (2021)',
    description:
      'In a 2021 Indian building-project conflict study, nine leading factors collectively accounted for 80% of identified conflict occurrence—including frequent scope changes and delayed progress payments (not scope changes alone).',
    populationLimit:
      'Study scope: Indian building projects surveyed in Journal of The Institution of Engineers (India): Series A (2021).',
    sourceName: 'Journal of The Institution of Engineers (India): Series A (2021)',
    sourceId: 'source-iei-2021',
  },
];

export const LANDING_SOURCES: SourceReference[] = [
  {
    id: 'source-iei-2021',
    name: 'Journal of The Institution of Engineers (India): Series A (2021)',
    title: 'Assessment of Critical Causes of Conflicts for Building Construction Projects in India Using Fuzzy Analytical Network Process',
    url: 'https://doi.org/10.1007/s40030-021-00551-y',
    scopeNote: 'Indian building projects (2021)',
  },
];
