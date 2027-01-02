import React from 'react';
import dynamic from 'next/dynamic';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { Hero } from '@/components/landing/Hero';
import { ProblemSection } from '@/components/landing/ProblemSection';

const HowItWorks = dynamic(
  () => import('@/components/landing/HowItWorks').then((m) => m.HowItWorks)
);
const ProductComparisonPreview = dynamic(
  () => import('@/components/landing/ProductComparisonPreview').then((m) => m.ProductComparisonPreview)
);
const ConnectedRecordSection = dynamic(
  () => import('@/components/landing/ConnectedRecordSection').then((m) => m.ConnectedRecordSection)
);
const LandingFAQ = dynamic(
  () => import('@/components/landing/LandingFAQ').then((m) => m.LandingFAQ)
);
const LandingFooter = dynamic(
  () => import('@/components/landing/LandingFooter').then((m) => m.LandingFooter)
);

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EE] overflow-x-hidden">
      <LandingNavbar />
      <Hero />
      <ProblemSection />
      <HowItWorks />
      <ProductComparisonPreview />
      <ConnectedRecordSection />
      <LandingFAQ />
      <LandingFooter />
    </div>
  );
}
