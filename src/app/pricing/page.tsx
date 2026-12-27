'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, ArrowLeft, ShieldCheck } from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    period: '/month',
    desc: 'For trying VaryTrail on your first project.',
    features: [
      'Up to 3 variations / month (enforced)',
      'BOQ upload & AI scope comparison',
      'Written instruction & notice tracker',
      'Secure 7-day client approval links',
    ],
  },
  {
    id: 'contractor',
    name: 'Contractor',
    price: '₹499',
    period: '/month',
    desc: 'For active solo contractors and interior teams.',
    popular: true,
    features: [
      'Unlimited variations & projects',
      'BOQ, Drawing & Spec comparison',
      'WhatsApp share & Evidence Pack PDF',
      'Version history & Approval Lock',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹1,499',
    period: '/month',
    desc: 'For multi-site fit-out and civil firms.',
    features: [
      'Everything in Contractor',
      '3-step route: Consultant → PM → Client',
      'Claim notice deadline alerts',
      'Priority AI BOQ extraction',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: '₹3,999',
    period: '/month',
    desc: 'For larger teams & QS departments.',
    features: [
      'Everything in Pro',
      'Pilot analytics & CSV exports',
      'EN / AR bilingual RTL workspace',
      'Dedicated onboarding support',
    ],
  },
];

export default function PricingPage() {
  const [activePlan, setActivePlan] = useState<'free' | 'paid'>('free');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setActivePlan(window.localStorage.getItem('varytrail_plan') === 'paid' ? 'paid' : 'free');
    }
  }, []);

  const switchDemoPlan = (plan: 'free' | 'paid') => {
    setActivePlan(plan);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('varytrail_plan', plan);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to VaryTrail
        </Link>
        <div className="text-xs bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
          <span className="text-slate-600">Current Demo Plan:</span>
          <strong className="text-slate-900 uppercase">{activePlan}</strong>
          <button
            type="button"
            onClick={() => switchDemoPlan(activePlan === 'free' ? 'paid' : 'free')}
            className="text-brand-600 font-bold underline"
          >
            Switch to {activePlan === 'free' ? 'Paid' : 'Free'}
          </button>
        </div>
      </div>

      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Simple Contractor Pricing
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Protect every variation claim
        </h1>
        <p className="text-sm text-slate-600">
          Start free with 3 variations/month. Upgrade anytime as your projects grow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-2xl border p-6 flex flex-col justify-between bg-white ${
              plan.popular ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-sm' : 'border-slate-200'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{plan.name}</h2>
                {plan.popular && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                    Popular
                  </span>
                )}
              </div>
              <div>
                <span className="text-3xl font-black text-slate-900">{plan.price}</span>
                <span className="text-xs text-slate-500">{plan.period}</span>
              </div>
              <p className="text-xs text-slate-600">{plan.desc}</p>
              <ul className="space-y-2 pt-2 border-t border-slate-100">
                {plan.features.map((f) => (
                  <li key={f} className="text-xs text-slate-700 flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => switchDemoPlan(plan.id === 'free' ? 'free' : 'paid')}
              className={`mt-6 w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                plan.popular
                  ? 'bg-brand-500 hover:bg-brand-600 text-white'
                  : 'bg-navy-900 hover:bg-slate-800 text-white'
              }`}
            >
              {plan.id === 'free' ? 'Use Free Plan' : `Select ${plan.name} (Demo)`}
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-brand-600" />
        <span>
          Prototype billing preview: payment gateway (Razorpay) integration is queued for production pilot.
        </span>
      </div>
    </div>
  );
}
