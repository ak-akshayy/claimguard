import React from 'react';
import dynamic from 'next/dynamic';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PrototypeBanner } from '@/components/landing/PrototypeBanner';
import { Hero } from '@/components/landing/Hero';
import { MoneyFlow } from '@/components/landing/MoneyFlow';

const ProductComparisonPreview = dynamic(
  () => import('@/components/landing/ProductComparisonPreview').then((m) => m.ProductComparisonPreview)
);
const InnovationSection = dynamic(
  () => import('@/components/landing/InnovationSection').then((m) => m.InnovationSection)
);
const HowItWorks = dynamic(
  () => import('@/components/landing/HowItWorks').then((m) => m.HowItWorks)
);
const ProblemSection = dynamic(
  () => import('@/components/landing/ProblemSection').then((m) => m.ProblemSection)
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
      <LandingNavbar />
      <PrototypeBanner />
      <Hero />
      <MoneyFlow />
      <HowItWorks />
      <ProductComparisonPreview />
      <InnovationSection />
      <ProblemSection />
      <PrototypeNotice />
      <FinalCTA />
      <SourcesList />
      <LandingFooter />
    </div>
  );
}
