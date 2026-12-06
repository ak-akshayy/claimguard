import React from 'react';
import dynamic from 'next/dynamic';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PrototypeBanner } from '@/components/landing/PrototypeBanner';
import { Hero } from '@/components/landing/Hero';

// Lazy-load below-the-fold sections for fast initial Lighthouse performance
const ProblemSection = dynamic(
  () => import('@/components/landing/ProblemSection').then((m) => m.ProblemSection)
);
const MoneyFlow = dynamic(
  () => import('@/components/landing/MoneyFlow').then((m) => m.MoneyFlow)
);
const SolutionCards = dynamic(
  () => import('@/components/landing/SolutionCards').then((m) => m.SolutionCards)
);
const HowItWorks = dynamic(
  () => import('@/components/landing/HowItWorks').then((m) => m.HowItWorks)
);
const PrototypeNotice = dynamic(
  () => import('@/components/landing/PrototypeNotice').then((m) => m.PrototypeNotice)
);
const FinalCTA = dynamic(
  () => import('@/components/landing/FinalCTA').then((m) => m.FinalCTA)
);
const SourcesList = dynamic(
  () => import('@/components/landing/SourcesList').then((m) => m.SourcesList)
);
const LandingFooter = dynamic(
  () => import('@/components/landing/LandingFooter').then((m) => m.LandingFooter)
);

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* A. Navbar */}
      <LandingNavbar />

      {/* B. Top prototype banner */}
      <PrototypeBanner />

      {/* C. Hero */}
      <Hero />

      {/* D. The Problem */}
      <ProblemSection />

      {/* E. "Where the money goes" example flow */}
      <MoneyFlow />

      {/* F. Solution cards */}
      <SolutionCards />

      {/* G. How it works */}
      <HowItWorks />

      {/* H. Prototype notice card */}
      <PrototypeNotice />

      {/* I. Final CTA */}
      <FinalCTA />

      {/* J. Sources section */}
      <SourcesList />

      {/* K. Footer */}
      <LandingFooter />
    </div>
  );
}
