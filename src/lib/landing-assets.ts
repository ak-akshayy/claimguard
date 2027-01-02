export interface LandingAsset {
  src: string;
  fallbackSrc: string;
  alt: string;
}

/**
 * Centralized landing-page photography map.
 * Replace any file inside /public/images/varytrail/ (or point src to .webp) to swap imagery cleanly.
 */
export const LANDING_ASSETS = {
  heroConstruction: {
    src: '/images/varytrail/hero-construction.jpg',
    fallbackSrc: '/images/hero-renovation.jpg',
    alt: 'Construction contractor reviewing blueprints at an active residential site at golden hour',
  },
  problemSite: {
    src: '/images/varytrail/problem-site.jpg',
    fallbackSrc: '/images/hero-renovation.jpg',
    alt: 'Contractor at a renovation site desk reviewing printed BOQ sheets and site drawings',
  },
  renovationInterior: {
    src: '/images/varytrail/renovation-interior.jpg',
    fallbackSrc: '/images/hero-renovation.jpg',
    alt: 'Modern apartment drawing room with recessed gypsum false ceiling and warm spotlights',
  },
  blueprintWorkspace: {
    src: '/images/varytrail/blueprint-workspace.jpg',
    fallbackSrc: '/images/hero-renovation.jpg',
    alt: 'Architectural renovation workspace with drawings and interior finishes',
  },
  completionSite: {
    src: '/images/varytrail/completion-site.jpg',
    fallbackSrc: '/images/hero-renovation.jpg',
    alt: 'Completed contemporary residential building and concrete terrace in warm golden light',
  },
} as const;
