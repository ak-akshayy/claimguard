import React from 'react';
import dynamic from 'next/dynamic';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PrototypeBanner } from '@/components/landing/PrototypeBanner';
import { Hero } from '@/components/landing/Hero';
import { MoneyFlow } from '@/components/landing/MoneyFlow';

const HowItWorks = dynamic(
  () => import('@/components/landing/HowItWorks').then((m) => m.HowItWorks)
);
const ProductComparisonPreview = dynamic(
  () => import('@/components/landing/ProductComparisonPreview').then((m) => m.ProductComparisonPreview)
);
const InnovationSection = dynamic(
  () => import('@/components/landing/InnovationSection').then((m) => m.InnovationSection)
);
const TargetCustomerSection = dynamic(
  () => import('@/components/landing/TargetCustomerSection').then((m) => m.TargetCustomerSection)
);
const BusinessModelSection = dynamic(
  () => import('@/components/landing/BusinessModelSection').then((m) => m.BusinessModelSection)
);
const ExpertConsultationSection = dynamic(
  () => import('@/components/landing/ExpertConsultationSection').then((m) => m.ExpertConsultationSection)
);
const ProblemSection = dynamic(
  () => import('@/components/landing/ProblemSection').then((m) => m.ProblemSection)
);
const ValidationRoadmapSection = dynamic(
  () => import('@/components/landing/ValidationRoadmapSection').then((m) => m.ValidationRoadmapSection)
);
const LandingFAQ = dynamic(
  () => import('@/components/landing/LandingFAQ').then((m) => m.LandingFAQ)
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] overflow-x-hidden">
      <LandingNavbar />
      <PrototypeBanner />
      <Hero />
      <MoneyFlow />
      <HowItWorks />
      <ProductComparisonPreview />
      <InnovationSection />
      <TargetCustomerSection />
      <BusinessModelSection />
      <ExpertConsultationSection />
      <ProblemSection />
      <ValidationRoadmapSection />
      <LandingFAQ />
      <PrototypeNotice />
      <FinalCTA />
      <SourcesList />
      <LandingFooter />
    </div>
  );
}
