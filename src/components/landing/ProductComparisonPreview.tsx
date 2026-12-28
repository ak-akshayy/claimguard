'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileText,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';

type DemoStepId = 1 | 2 | 3 | 4 | 5;

const DEMO_STEPS: Array<{
  id: DemoStepId;
  shortTitle: string;
  status: string;
  statusTone: string;
  title: string;
  description: string;
}> = [
  {
    id: 1,
    shortTitle: '01 Agreement',
    status: 'Baseline Locked',
    statusTone: 'bg-slate-100 text-slate-800 border-slate-200',
    title: 'Original BOQ — Sharma Residence (2BHK Renovation)',
    description:
      'Three agreed baseline items are locked before work begins so every later change has a clear reference.',
  },
  {
    id: 2,
    shortTitle: '02 Instruction',
    status: 'Instruction Recorded',
    statusTone: 'bg-slate-100 text-slate-800 border-slate-200',
    title: 'Written Instruction Logged (Not Client Approval)',
    description:
      'Who instructed: Amit Sharma • Channel: WhatsApp • Request: "6 additional spotlights and extend false ceiling."',
  },
  {
    id: 3,
    shortTitle: '03 Compare & Price',
    status: 'Contractor Review Pending',
    statusTone: 'bg-amber-50 text-amber-800 border-amber-200',
    title: 'AI-Assisted Comparison + Contract-Rate Math',
    description:
      'Spotlights use BOQ rate (6 × ₹850 = ₹5,100). False ceiling extension flags missing sq. ft. for clarification.',
  },
  {
    id: 4,
    shortTitle: '04 Approval',
    status: 'Approval Pending → Client Approved (v1)',
    statusTone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    title: 'Version-Specific 7-Day Client Approval Link',
    description:
      'Client opens the link without logging in to Approve, Reject, or Request Revision. Approved v1 locks scope and price.',
  },
  {
    id: 5,
    shortTitle: '05 Completion',
    status: 'Work Completed → Payment Pending',
    statusTone: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    title: 'Completion Photos & Evidence-to-Claim PDF',
    description:
      'Contractor uploads after-work photos, confirms final quantity, and exports the ordered Evidence Pack PDF.',
  },
];

export const ProductComparisonPreview: React.FC = () => {
  const router = useRouter();
  const { quickDemoLogin } = useAuth();
  const [activeStep, setActiveStep] = useState<DemoStepId>(3);
  const [selectedItem, setSelectedItem] = useState<'spotlights' | 'ceiling'>('spotlights');
  const [demoLoading, setDemoLoading] = useState(false);

  const stepMeta = DEMO_STEPS.find((s) => s.id === activeStep) || DEMO_STEPS[2];

  const handleOpenLiveWorkspace = async () => {
    try {
      setDemoLoading(true);
      const res = await demoLoginAction();
      if (res.success) {
        quickDemoLogin();
        router.push('/dashboard');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch {
      router.push('/login');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <section className="bg-[#FAF8F5] py-14 sm:py-20 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Interactive Walkthrough • Sample Demonstration
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12141A]">
              Explore Sharma Residence step by step
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 self-start md:self-auto">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            AI suggestion, human decision
          </span>
        </div>

        {/* 5-Step Interactive Stepper */}
        <div className="flex flex-wrap gap-2">
          {DEMO_STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStep(step.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                step.id === activeStep
                  ? 'bg-[#12141A] text-white border-[#12141A]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {step.shortTitle}
            </button>
          ))}
        </div>

        {/* Interactive Stage Card */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 bg-[#12141A] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-400" />
              {stepMeta.title}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${stepMeta.statusTone}`}>
              {stepMeta.status}
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <p className="text-xs sm:text-sm text-slate-600">{stepMeta.description}</p>

            {activeStep === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">BOQ Item #1</span>
                  <strong className="text-slate-900 text-sm block mt-0.5">12 electrical points</strong>
                  <span className="text-slate-600">Rate: ₹850 / point (₹10,200)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">BOQ Item #2</span>
                  <strong className="text-slate-900 text-sm block mt-0.5">400 sq. ft. false ceiling</strong>
                  <span className="text-slate-600">Rate: ₹95 / sq. ft. (₹38,000)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">BOQ Item #3</span>
                  <strong className="text-slate-900 text-sm block mt-0.5">1,200 sq. ft. wall painting</strong>
                  <span className="text-slate-600">Rate: ₹18 / sq. ft. (₹21,600)</span>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Instruction Record</span>
                  <p><strong className="text-slate-900">Who:</strong> Amit Sharma (Client)</p>
                  <p><strong className="text-slate-900">Channel:</strong> WhatsApp message</p>
                  <p><strong className="text-slate-900">Request:</strong> &ldquo;6 additional spotlights and extend false ceiling.&rdquo;</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">Guardrail Active</span>
                  <p className="text-amber-950 font-semibold">
                    Status is &ldquo;Instruction Recorded&rdquo; — NOT Client Approved.
                  </p>
                  <p className="text-amber-900">
                    VaryTrail blocks sending for approval until pricing is reviewed and confirmed by the contractor.
                  </p>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItem('spotlights')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      selectedItem === 'spotlights'
                        ? 'bg-brand-50 border-brand-400 text-brand-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Item A: 6 Additional Spotlights
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedItem('ceiling')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      selectedItem === 'ceiling'
                        ? 'bg-brand-50 border-brand-400 text-brand-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Item B: Extend False Ceiling
                  </button>
                </div>

                {selectedItem === 'spotlights' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Potential Additional Work
                        </span>
                        <span className="text-slate-500 font-semibold">BOQ Ref: 12 points @ ₹850</span>
                      </div>
                      <p className="text-slate-700">
                        <strong>Reason:</strong> Request adds 6 new spotlights beyond the 12 electrical points in the original BOQ.
                      </p>
                      <p className="font-mono font-bold text-slate-900">
                        Calculation: 6 × ₹850 = ₹5,100 (Contract rate)
                      </p>
                    </div>
                    <div className="lg:col-span-5 relative h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <Image
                        src="/screenshots/ai-comparison.png"
                        alt="VaryTrail AI Scope Comparison screen"
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                        <HelpCircle className="w-3.5 h-3.5" /> Quantity or Specification Change
                      </span>
                      <span className="text-slate-500 font-semibold">BOQ Ref: 400 sq. ft. false ceiling</span>
                    </div>
                    <p className="text-slate-700">
                      <strong>Clarification needed:</strong> Exact extended sq. ft. is missing from the request. VaryTrail will not invent a quantity—contractor measures on site first.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeStep === 4 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="space-y-1">
                  <strong className="text-slate-900 text-sm block">
                    7-Day Version-Locked Client Link (v1)
                  </strong>
                  <p className="text-slate-600">
                    Client can Approve, Reject, or Request Revision without creating an account. Editing price after approval creates v2 and resets approval.
                  </p>
                </div>
                <a
                  href="/approve/cg_demo_token_sharma2026"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#12141A] text-white font-semibold px-4 py-2.5 rounded-xl shrink-0"
                >
                  Open Sample Client Link
                  <ExternalLink className="w-3.5 h-3.5 text-brand-400" />
                </a>
              </div>
            )}

            {activeStep === 5 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <strong className="text-slate-900 text-sm block">
                    Evidence-to-Claim PDF Pack
                  </strong>
                  <p className="text-slate-600 leading-relaxed">
                    Ordered record: Instruction → BOQ/drawing reference → Client request → AI comparison → Confirmed price → Approved version &amp; timestamp → Before/after photos → Final amount &amp; payment status.
                  </p>
                </div>
                <div className="lg:col-span-5 relative h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <Image
                    src="/screenshots/claim-pdf.png"
                    alt="VaryTrail Evidence-to-Claim PDF preview"
                    fill
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}

            {/* Footer Action */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">
                Sample demonstration • No backend changes occur until you open the live workspace.
              </span>
              <button
                type="button"
                onClick={handleOpenLiveWorkspace}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
              >
                {demoLoading ? 'Opening...' : 'Try this in the Live Demo'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
