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
    label: 'Indian Building-Project Conflicts (2021)',
    description:
      'Frequent scope changes and delayed progress payments are among the 9 factors behind 80% of building-project conflicts.',
    populationLimit: 'Study scope: Indian building projects (not all small residential sites)',
    sourceName: 'Journal of The Institution of Engineers (India), Series A (2021)',
    sourceId: 'source-iei',
  },
  {
    number: '~26%',
    label: 'Arbitration Claim Recovery Sample',
    description:
      'In an Indian CPWD arbitration sample, only ~26% of claimed amounts were awarded (₹7.46 lakh of ₹25.63 lakh).',
    populationLimit: 'Study scope: Indian CPWD public-works arbitration sample (2018)',
    sourceName: 'Journal of Construction in Developing Countries (2018)',
    sourceId: 'source-jcdc',
  },
  {
    number: '60%+',
    label: 'Variation-Linked Disputes Globally',
    description:
      'Variation orders and scope changes are involved in over 60% of construction disputes globally.',
    populationLimit: 'Study scope: Global construction industry overview (2024)',
    sourceName: 'MDPI Buildings (2024), via Xpedeon',
    sourceId: 'source-mdpi-xpedeon',
  },
];

export const LANDING_SOURCES: SourceReference[] = [
  {
    id: 'source-iei',
    name: 'Journal of The Institution of Engineers (India), Series A (2021)',
    title: 'Factors Causing Conflicts in Indian Building Projects',
    url: 'https://link.springer.com/journal/40030',
    scopeNote: 'Indian building projects',
  },
  {
    id: 'source-jcdc',
    name: 'Journal of Construction in Developing Countries (2018)',
    title: 'CPWD Construction Arbitration Claims & Award Ratios',
    url: 'https://ejournal.usm.my/jcdc/',
    scopeNote: 'Indian CPWD arbitration sample',
  },
  {
    id: 'source-mdpi-xpedeon',
    name: 'MDPI Buildings (2024), via Xpedeon',
    title: 'Variation Orders & Construction Disputes Overview',
    url: 'https://www.xpedeon.com/blog/construction-variation-orders',
    scopeNote: 'Global construction industry',
  },
];
