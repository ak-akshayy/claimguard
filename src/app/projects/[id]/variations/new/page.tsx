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
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, ScopeItem, VariationClassification } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { createVariationAction } from '@/app/actions/contractor-actions';

function NewVariationForm() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);

  // Pre-fill from query params if available from AI scope check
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
  const [clientRequestId] = useState(searchParams.get('requestId') || null);

  const [additionalQuantity, setAdditionalQuantity] = useState(
    Number(searchParams.get('qty')) || 1
  );
  const [unit, setUnit] = useState(searchParams.get('unit') || 'points');
  const [unitRate, setUnitRate] = useState(
    Number(searchParams.get('rate')) || 850
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!projectId) return;
      const proj = await dataStore.getProject(projectId);
      const scopes = await dataStore.getScopeItems(projectId);
      setProject(proj);
      setScopeItems(scopes);

      // If scopeItemId matched and unit/rate are default, pick up rate from matched item
      if (searchParams.get('boqItemId')) {
        const matched = scopes.find((s) => s.id === searchParams.get('boqItemId'));
        if (matched) {
          if (!searchParams.get('rate')) setUnitRate(matched.unit_rate);
          if (!searchParams.get('unit')) setUnit(matched.unit);
        }
      }
    }
    load();
  }, [projectId, searchParams]);

  const totalAmount = (Number(additionalQuantity) || 0) * (Number(unitRate) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Variation title is required.');
      return;
    }

    if (additionalQuantity <= 0 || unitRate <= 0) {
      setError('Please provide a valid quantity and unit rate greater than zero.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await createVariationAction({
        project_id: projectId,
        client_request_id: clientRequestId,
        title: title.trim(),
        description: description.trim(),
        scope_item_id: scopeItemId || null,
        ai_classification: aiClassification,
        contractor_classification: contractorClassification,
        additional_quantity: Number(additionalQuantity),
        unit: unit.trim() || 'units',
        unit_rate: Number(unitRate),
        total_amount: totalAmount,
        status: 'draft',
        approval_status: 'pending',
        billing_status: 'not_billed',
      });

      if (!result.success) {
        setError(result.error || 'Failed to create variation order.');
        setLoading(false);
        return;
      }

      router.push(`/projects/${projectId}/variations/${result.variation.id}`);
    } catch {
      setError('Failed to create variation order.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <Link
        href={`/projects/${projectId}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to project
      </Link>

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
              placeholder="Supply & fixing of 6 additional LED COB spotlight points wired to existing switchboard..."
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
                onChange={(e) => setScopeItemId(e.target.value)}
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

          {/* Pricing Breakdown: Quantity, Unit, Unit Rate, Total */}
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

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 text-brand-400" />
              {loading ? 'Creating Variation...' : 'Create Variation & Generate Order'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NewVariationPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-slate-500">Loading form...</div>}>
      <NewVariationForm />
    </Suspense>
  );
}
