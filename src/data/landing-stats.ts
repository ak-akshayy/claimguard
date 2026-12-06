export interface ProblemStat {
  number: string;
  label: string;
  description: string;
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
    number: '60%+',
    label: 'Global Construction Disputes',
    description:
      'Variation orders are involved in over 60% of construction disputes globally.',
    sourceName: 'MDPI Buildings (2024), via Xpedeon',
    sourceId: 'source-mdpi-xpedeon',
  },
  {
    number: '10-15%',
    label: 'Contract Value Impact',
    description:
      'Change orders typically cost 10-15% of contract value on major projects.',
    sourceName: 'Smartsheet',
    sourceId: 'source-smartsheet',
  },
  {
    number: '25%+',
    label: 'Weak Documentation Risk',
    description:
      'Change orders on commercial projects can exceed 25% when scope documentation is weak.',
    sourceName: 'Provision, citing Navigant/AIA',
    sourceId: 'source-provision',
  },
  {
    number: '80%',
    label: 'Indian Building Conflicts',
    description:
      'In India, frequent scope changes and delayed progress payments are among the nine factors behind 80% of building-project conflicts.',
    sourceName: 'Journal of The Institution of Engineers (India), Series A',
    sourceId: 'source-iei',
  },
  {
    number: '~26%',
    label: 'Arbitration Recovery Rate',
    description:
      'In an Indian CPWD arbitration sample, only about 26% of the claimed amount was awarded (Rs 7.46 lakh of Rs 25.63 lakh).',
    sourceName: 'Journal of Construction in Developing Countries (2018)',
    sourceId: 'source-jcdc',
  },
  {
    number: '1,445 days',
    label: 'Dispute Resolution Time',
    description:
      'Average time to resolve a dispute in India, with costs up to 31% of claim value.',
    sourceName: 'Deloitte India',
    sourceId: 'source-deloitte',
  },
  {
    number: '97%',
    label: 'MSME WhatsApp Usage',
    description:
      'Indian MSMEs using WhatsApp or WhatsApp Business.',
    sourceName: 'PayNearby MSME Digital Index 2024',
    sourceId: 'source-paynearby',
  },
  {
    number: '77%',
    label: 'Disconnected Documentation',
    description:
      'Construction professionals globally who store at least half of their project documentation across disconnected channels.',
    sourceName: 'CIJ survey report (2026)',
    sourceId: 'source-cij',
  },
];

export const CASH_FLOW_DELAY_STRIP = {
  headline: 'MSME payment delays: 46-90 days (38.6%), 91-180 days (27.3%), 180+ days (11.7%)',
  sourceName: 'WTC Mumbai MSME Survey 2026',
  sourceId: 'source-wtc-mumbai',
  scopeLabel: 'MSME-wide data (not construction-only)',
};

export const LANDING_SOURCES: SourceReference[] = [
  {
    id: 'source-mdpi-xpedeon',
    name: 'MDPI Buildings (2024), via Xpedeon',
    title: 'Variation Orders & Construction Disputes Overview',
    url: 'https://www.xpedeon.com/blog/construction-variation-orders',
    scopeNote: 'Global construction industry',
  },
  {
    id: 'source-smartsheet',
    name: 'Smartsheet',
    title: 'Construction Change Order Management Guide',
    url: 'https://www.smartsheet.com/content/construction-change-orders',
    scopeNote: 'Global major projects',
  },
  {
    id: 'source-provision',
    name: 'Provision (citing Navigant / AIA)',
    title: 'Managing Scope Documentation & Change Orders',
    url: 'https://www.provision.com/resources/change-orders',
    scopeNote: 'Commercial construction projects',
  },
  {
    id: 'source-iei',
    name: 'Journal of The Institution of Engineers (India), Series A',
    title: 'Factors Causing Conflicts in Indian Building Projects',
    url: 'https://link.springer.com/journal/40030',
    scopeNote: 'India building projects',
  },
  {
    id: 'source-jcdc',
    name: 'Journal of Construction in Developing Countries (2018)',
    title: 'CPWD Construction Arbitration Claims & Award Ratios',
    url: 'https://ejournal.usm.my/jcdc/',
    scopeNote: 'Indian CPWD arbitration sample',
  },
  {
    id: 'source-deloitte',
    name: 'Deloitte India',
    title: 'Construction Dispute Resolution & Cost Study in India',
    url: 'https://www2.deloitte.com/in/en.html',
    scopeNote: 'India infrastructure & construction',
  },
  {
    id: 'source-paynearby',
    name: 'PayNearby MSME Digital Index 2024',
    title: 'Digital & WhatsApp Adoption Among Indian MSMEs',
    url: 'https://paynearby.in/',
    scopeNote: 'MSME-wide (India)',
  },
  {
    id: 'source-cij',
    name: 'CIJ Survey Report (2026)',
    title: 'Disconnected Project Documentation in Construction',
    url: 'https://www.constructionindustryjournal.com/',
    scopeNote: 'Global construction professionals',
  },
  {
    id: 'source-wtc-mumbai',
    name: 'WTC Mumbai MSME Survey 2026',
    title: 'MSME Receivables & Delayed Payment Cycles',
    url: 'https://www.wtcmumbai.org/',
    scopeNote: 'MSME-wide (India, not construction-only)',
  },
];
