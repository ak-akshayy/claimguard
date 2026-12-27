'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileCheck2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Calculator,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  Camera,
  Upload,
  X,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import {
  Project,
  ScopeItem,
  ClientRequest,
  VariationClassification,
  InstructionChannel,
} from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { createDefaultApprovalChain, getNoticeStatus } from '@/lib/notice-utils';
import { createVariationAction } from '@/app/actions/contractor-actions';

function VariationFromRequestForm() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const requestId = params.requestId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [request, setRequest] = useState<ClientRequest | null>(null);
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  // Pre-fill from search params (passed by AI comparison page)
  const [title, setTitle] = useState(
    searchParams.get('title') || 'Extra Work Variation Claim'
  );
  const [description, setDescription] = useState(
    searchParams.get('description') || ''
  );
  const [scopeItemId, setScopeItemId] = useState(
    searchParams.get('boqItemId') || ''
  );
  const [aiClassification] = useState<VariationClassification>(
    (searchParams.get('classification') as VariationClassification) ||
      'Potential Additional Work'
  );
  const [contractorClassification, setContractorClassification] =
    useState<VariationClassification>(aiClassification);

  const [additionalQuantity, setAdditionalQuantity] = useState(
    Number(searchParams.get('qty')) || 1
  );
  const [unit, setUnit] = useState(searchParams.get('unit') || 'units');
  const [unitRate, setUnitRate] = useState(
    Number(searchParams.get('rate')) || 0
  );

  // Before-work photo (optional)
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [beforePhotoName, setBeforePhotoName] = useState<string | null>(null);

  // Step 1: Written Instruction First
  const [instructedBy, setInstructedBy] = useState('');
  const [instructedAt, setInstructedAt] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [instructionChannel, setInstructionChannel] =
    useState<InstructionChannel>('whatsapp');
  const [instructionText, setInstructionText] = useState('');
  const [instructionPhoto, setInstructionPhoto] = useState<string | null>(null);
  const [instructionPhotoName, setInstructionPhotoName] = useState<string | null>(null);

  // Claim Notice Deadline
  const [noticeDate, setNoticeDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [noticeDeadlineDays, setNoticeDeadlineDays] = useState<number>(28);

  // Human Final Decision Confirmation
  const [confirmedByName, setConfirmedByName] = useState('Rajesh Kumar');
  const [humanConfirmed, setHumanConfirmed] = useState(false);

  // Material, Labour & Schedule Impact (E2 / F1)
  const [materialImpact, setMaterialImpact] = useState('');
  const [labourImpact, setLabourImpact] = useState('');
  const [scheduleImpactDays, setScheduleImpactDays] = useState<number>(2);
  const [estimatedCompletionTime, setEstimatedCompletionTime] = useState('2-3 working days');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!requestId) return;
      try {
        setPageLoading(true);
        setPageError(null);

        const allProjects = await dataStore.getProjects();
        let foundReq: ClientRequest | null = null;
        let foundProj: Project | null = null;

        for (const p of allProjects) {
          const reqs = await dataStore.getClientRequests(p.id);
          const r = reqs.find((it) => it.id === requestId);
          if (r) {
            foundReq = r;
            foundProj = p;
            break;
          }
        }

        if (!foundReq || !foundProj) {
          throw new Error('Client request or project not found.');
        }

        setRequest(foundReq);
        setProject(foundProj);
        setInstructionText(foundReq.request_text || '');
        setInstructedBy(foundProj.client_name || '');

        const prof = await dataStore.getCurrentProfile();
        if (prof?.full_name) setConfirmedByName(prof.full_name);

        const scopes = await dataStore.getScopeItems(foundProj.id);
        setScopeItems(scopes);

        // Check if variation already exists for this request
        const allVars = await dataStore.getVariations();
        const existing = allVars.find((v) => v.client_request_id === requestId);
        if (existing) {
          router.replace(`/projects/${foundProj.id}/variations/${existing.id}`);
          return;
        }

        // Auto-fill from matched BOQ item if passed
        if (searchParams.get('boqItemId')) {
          const matched = scopes.find((s) => s.id === searchParams.get('boqItemId'));
          if (matched) {
            if (!searchParams.get('rate') || Number(searchParams.get('rate')) === 0) {
              setUnitRate(matched.unit_rate);
            }
            if (!searchParams.get('unit')) {
              setUnit(matched.unit);
            }
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error loading data.';
        setPageError(msg);
      } finally {
        setPageLoading(false);
      }
    }

    loadData();
  }, [requestId, searchParams]);

  const totalAmount = (Number(additionalQuantity) || 0) * (Number(unitRate) || 0);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, etc.).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBeforePhoto(reader.result as string);
      setBeforePhotoName(file.name);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setBeforePhoto(null);
    setBeforePhotoName(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!project) {
      setError('Project not found. Cannot create variation.');
      return;
    }

    if (!title.trim()) {
      setError('Variation title is required.');
      return;
    }

    if (additionalQuantity <= 0) {
      setError('Additional quantity must be greater than zero.');
      return;
    }

    if (unitRate <= 0) {
      setError('Unit rate must be greater than zero.');
      return;
    }

    if (!unit.trim()) {
      setError('Unit of measurement is required.');
      return;
    }

    if (!instructedBy.trim() || !instructionText.trim()) {
      setError('Record Instruction first: who instructed and instruction text are required.');
      return;
    }

    if (!humanConfirmed || !confirmedByName.trim()) {
      setError('Human review required: please confirm "Reviewed and confirmed by [name]".');
      return;
    }

    const matchedBoq = scopeItems.find((s) => s.id === scopeItemId);
    const rateSource =
      matchedBoq && Number(unitRate) === Number(matchedBoq.unit_rate)
        ? 'contract_boq'
        : searchParams.get('rate')
          ? 'ai_suggestion'
          : 'manual';

    setSubmitting(true);
    setError(null);

    try {
      const variationPayload = {
        project_id: project.id,
        client_request_id: requestId,
        title: title.trim(),
        description: description.trim(),
        scope_item_id: scopeItemId || null,
        ai_classification: (searchParams.get('aiOriginal') as VariationClassification) || aiClassification,
        contractor_classification: contractorClassification,
        ai_overridden:
          searchParams.get('aiOverridden') === '1' ||
          contractorClassification !== ((searchParams.get('aiOriginal') as VariationClassification) || aiClassification),
        additional_quantity: Number(additionalQuantity),
        unit: unit.trim(),
        unit_rate: Number(unitRate),
        total_amount: totalAmount,
        status: 'draft' as const,
        approval_status: 'pending' as const,
        billing_status: 'not_billed' as const,
        approved_version: 0,
        current_version: 1,
        pre_work_readiness_score: 0,
        completion_readiness_score: 0,
        instruction: {
          instructed_by: instructedBy.trim(),
          instructed_at: new Date(instructedAt).toISOString(),
          channel: instructionChannel,
          text: instructionText.trim(),
          photo_url: instructionPhoto,
          photo_name: instructionPhotoName,
        },
        notice_date: new Date(noticeDate).toISOString(),
        notice_deadline_days: Number(noticeDeadlineDays) || 28,
        approval_chain: createDefaultApprovalChain(1),
        reviewed_confirmed_by: confirmedByName.trim(),
        reviewed_confirmed_at: new Date().toISOString(),
        rate_source: rateSource as 'contract_boq' | 'ai_suggestion' | 'manual',
        ai_suggested_rate: rateSource === 'ai_suggestion',
        matched_reference:
          searchParams.get('ref') ||
          (matchedBoq ? `BOQ: ${matchedBoq.item_name} (${formatINR(matchedBoq.unit_rate)}/${matchedBoq.unit})` : null),
        material_impact: materialImpact.trim() || null,
        labour_impact: labourImpact.trim() || null,
        schedule_impact_days: Number(scheduleImpactDays) || 0,
        estimated_completion_time: estimatedCompletionTime.trim() || null,
      };

      let variationId = '';
      if (await dataStore.hasLiveAuthUser()) {
        const result = await createVariationAction(variationPayload);
        if (!result.success || !result.variation) {
          setError(result.error || 'Failed to create variation.');
          setSubmitting(false);
          return;
        }
        variationId = result.variation.id;
      } else {
        const created = await dataStore.createVariation(variationPayload);
        variationId = created.id;
      }

      // If before-work photo was uploaded, save it as a variation file
      if (beforePhoto && variationId) {
        try {
          await dataStore.uploadVariationFile(variationId, {
            url: beforePhoto,
            type: 'image',
            stage: 'before',
            name: beforePhotoName || 'before-work-photo.jpg',
          });
        } catch {
          console.error('Failed to save before-work photo');
        }
      }

      // Navigate to variation details page
      router.push(`/projects/${project.id}/variations/${variationId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create variation.';
      setError(msg);
      setSubmitting(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-3">
        <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500">Loading variation form...</p>
      </div>
    );
  }

  if (pageError || !request || !project) {
    return (
      <div className="py-16 text-center max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Cannot Create Variation</h3>
        <p className="text-xs text-slate-500 mt-1">
          {pageError || 'Client request or project not found.'}
        </p>
        <Link
          href="/projects"
          className="mt-4 inline-block bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-xl"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16 px-4">
      <Link
        href={`/requests/${requestId}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Scope Comparison
      </Link>

      {/* AI Context Banner */}
      <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-600" />
          <span className="text-xs font-bold text-brand-800 uppercase tracking-wider">
            AI-Assisted Variation from Client Request
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          Client Request: &ldquo;{request.request_text}&rdquo;
        </p>
        <p className="text-[11px] text-slate-500">
          Project: <strong className="text-slate-700">{project.project_name}</strong> • Client: {project.client_name}
        </p>
      </div>

      {/* AI Suggestion Guardrail Warning */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <strong className="text-amber-900 font-bold">
              AI suggestion, human decision
            </strong>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              Contractor Review Required
            </span>
          </div>
          <span>
            AI only suggests scope classification and quantities. A human must record the written instruction and confirm all rates before anything is sent.
          </span>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Create Variation Claim
            </h1>
            <p className="text-xs text-slate-500">
              Establish commercial pricing and generate a client sign-off link.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* STEP 1: RECORD WRITTEN INSTRUCTION FIRST */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                1. Record Instruction (Required before sending)
              </span>
              <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                Written Audit Trail
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Who Instructed *
                </label>
                <input
                  type="text"
                  required
                  value={instructedBy}
                  onChange={(e) => setInstructedBy(e.target.value)}
                  placeholder="e.g. Eng. Khalid / Client"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={instructedAt}
                  onChange={(e) => setInstructedAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Channel *
                </label>
                <select
                  value={instructionChannel}
                  onChange={(e) => setInstructionChannel(e.target.value as InstructionChannel)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="site">Site Instruction</option>
                  <option value="verbal">Verbal (Logged)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Instruction Text *
              </label>
              <textarea
                rows={2}
                required
                value={instructionText}
                onChange={(e) => setInstructionText(e.target.value)}
                placeholder="Exact instruction received..."
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:border-brand-400 text-slate-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-brand-500" />
                {instructionPhotoName ? `Attached: ${instructionPhotoName}` : 'Attach Screenshot / Photo (Optional)'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file || file.size > 5 * 1024 * 1024) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      setInstructionPhoto(reader.result as string);
                      setInstructionPhotoName(file.name);
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
              </label>
              {instructionPhoto && (
                <button
                  type="button"
                  onClick={() => {
                    setInstructionPhoto(null);
                    setInstructionPhotoName(null);
                  }}
                  className="text-[11px] text-rose-600 font-semibold"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Variation Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 6 Extra Spotlights in Drawing Room"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Detailed Description & Specifications
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Supply & fixing of additional work items as requested by client on-site..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Link to Original BOQ Item (Optional)
              </label>
              <select
                value={scopeItemId}
                onChange={(e) => {
                  setScopeItemId(e.target.value);
                  // Auto-fill unit and rate from matched item
                  const matched = scopeItems.find((s) => s.id === e.target.value);
                  if (matched) {
                    setUnit(matched.unit);
                    setUnitRate(matched.unit_rate);
                  }
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">— Standalone / New Work Item —</option>
                {scopeItems.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.item_name} ({s.quantity} {s.unit} @ {formatINR(s.unit_rate)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contractor Classification *
              </label>
              <select
                value={contractorClassification}
                onChange={(e) =>
                  setContractorClassification(e.target.value as VariationClassification)
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="Potential Additional Work">Potential Additional Work</option>
                <option value="Quantity or Specification Change">
                  Quantity or Specification Change
                </option>
                <option value="Already Included">Already Included</option>
                <option value="Needs Clarification">Needs Clarification</option>
              </select>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Calculator className="w-4 h-4 text-brand-600" />
              Commercial Pricing Breakdown
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Additional Quantity *
                </label>
                <input
                  type="number"
                  required
                  step="any"
                  min="0.1"
                  value={additionalQuantity}
                  onChange={(e) => setAdditionalQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Unit of Measurement *
                </label>
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="points, sq ft, nos"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Unit Rate (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  step="any"
                  min="1"
                  value={unitRate}
                  onChange={(e) => setUnitRate(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold text-slate-900 bg-white"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  Formula: <span className="font-mono text-slate-900">{additionalQuantity || 0} {unit} × {formatINR(unitRate || 0)}</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                  {scopeItems.some((s) => s.id === scopeItemId && Number(s.unit_rate) === Number(unitRate))
                    ? 'Contract BOQ Rate'
                    : 'Suggestion — Confirm Rate'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Calculated Variation Total:
                </span>
                <span className="text-lg font-black text-brand-700">
                  {formatINR(totalAmount)}
                </span>
              </div>
            </div>

            {/* Original vs Proposed + Material, Labour & Schedule Impact (E2) */}
            <div className="pt-3 border-t border-slate-200/80 space-y-3">
              {(() => {
                const matched = scopeItems.find((s) => s.id === scopeItemId);
                return matched ? (
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] grid grid-cols-2 gap-2">
                    <div>
                      <span className="font-bold text-slate-500 uppercase block">Original BOQ</span>
                      <span className="text-slate-800">{matched.quantity} {matched.unit} @ {formatINR(matched.unit_rate)} = {formatINR(matched.total_amount)}</span>
                    </div>
                    <div>
                      <span className="font-bold text-brand-700 uppercase block">Proposed (+Variation)</span>
                      <span className="text-slate-900 font-semibold">{matched.quantity + (Number(additionalQuantity) || 0)} {unit} ({formatINR(matched.total_amount + totalAmount)})</span>
                    </div>
                  </div>
                ) : null;
              })()}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={materialImpact}
                  onChange={(e) => setMaterialImpact(e.target.value)}
                  placeholder="Material impact (e.g. 6 COB spots)"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={labourImpact}
                  onChange={(e) => setLabourImpact(e.target.value)}
                  placeholder="Labour impact (e.g. 2 electricians)"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={estimatedCompletionTime}
                  onChange={(e) => setEstimatedCompletionTime(e.target.value)}
                  placeholder="Est. completion time (e.g. 3 days)"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>
          </div>

          {/* Claim Notice Deadline Tracker */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Claim Notice Deadline
              </span>
              {(() => {
                const notice = getNoticeStatus(noticeDate, noticeDeadlineDays);
                return (
                  <span title={notice.tooltip} className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${notice.badgeClass}`}>
                    {notice.label}
                  </span>
                );
              })()}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Notice Date *
                </label>
                <input
                  type="date"
                  required
                  value={noticeDate}
                  onChange={(e) => setNoticeDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Contractual Deadline (Days, default 28) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  required
                  value={noticeDeadlineDays}
                  onChange={(e) => setNoticeDeadlineDays(Number(e.target.value) || 28)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Before-Work Photo Upload */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Camera className="w-4 h-4 text-brand-600" />
              Before-Work Photo (Optional)
            </span>
            <p className="text-[11px] text-slate-500">
              Capture the existing condition before additional work begins. This strengthens your variation claim evidence.
            </p>

            {beforePhoto ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={beforePhoto}
                  alt="Before work"
                  className="w-32 h-32 rounded-xl object-cover border border-slate-200"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-sm hover:bg-rose-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <p className="text-[10px] text-slate-500 mt-1 truncate max-w-[128px]">
                  {beforePhotoName}
                </p>
              </div>
            ) : (
              <label className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:border-brand-400 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-brand-500" />
                Select Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Human Final Decision Confirmation */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3">
            <span className="text-xs font-bold text-emerald-950 block">
              Human Final Decision (Required before sending)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <input
                type="text"
                value={confirmedByName}
                onChange={(e) => setConfirmedByName(e.target.value)}
                placeholder="Reviewer Full Name"
                className="px-3 py-2 rounded-lg border border-emerald-300 text-xs bg-white"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-emerald-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={humanConfirmed}
                  onChange={(e) => setHumanConfirmed(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                Reviewed and confirmed by {confirmedByName || '[name]'}
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-brand-400" />
              {submitting ? 'Creating Variation...' : 'Create Variation & Generate Order'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function VariationFromRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-xs text-slate-500">
          Loading form...
        </div>
      }
    >
      <VariationFromRequestForm />
    </Suspense>
  );
}
