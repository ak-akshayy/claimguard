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
import { Project, ScopeItem, ClientRequest, VariationClassification } from '@/types/database';
import { formatINR } from '@/lib/formatters';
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

    setSubmitting(true);
    setError(null);

    try {
      const result = await createVariationAction({
        project_id: project.id,
        client_request_id: requestId,
        title: title.trim(),
        description: description.trim(),
        scope_item_id: scopeItemId || null,
        ai_classification: aiClassification,
        contractor_classification: contractorClassification,
        additional_quantity: Number(additionalQuantity),
        unit: unit.trim(),
        unit_rate: Number(unitRate),
        total_amount: totalAmount,
        status: 'draft',
        approval_status: 'pending',
        billing_status: 'not_billed',
      });

      if (!result.success) {
        setError(result.error || 'Failed to create variation.');
        setSubmitting(false);
        return;
      }

      const variation = result.variation;

      // If before-work photo was uploaded, save it as a variation file
      if (beforePhoto && variation) {
        try {
          await dataStore.uploadVariationFile(variation.id, {
            url: beforePhoto,
            type: 'image',
            stage: 'before',
            name: beforePhotoName || 'before-work-photo.jpg',
          });
        } catch {
          // Non-critical: photo save failure doesn't block variation creation
          console.error('Failed to save before-work photo');
        }
      }

      // Navigate to variation details page
      router.push(`/projects/${project.id}/variations/${variation.id}`);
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
          <strong className="block text-amber-900 font-bold mb-0.5">
            AI suggestion — contractor review required
          </strong>
          <span>
            The scope description, item classification, and suggested quantities are AI estimates. You must review and confirm all commercial figures before generating an official client order.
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

        <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Calculated Variation Total:
              </span>
              <span className="text-lg font-black text-brand-700">
                {formatINR(totalAmount)}
              </span>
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
