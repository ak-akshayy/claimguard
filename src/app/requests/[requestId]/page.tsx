'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileCheck2,
  RefreshCw,
  PlusCircle,
  FileSpreadsheet,
  AlertCircle,
  Building,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, ScopeItem, ClientRequest, ScopeComparisonResult, Variation } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';

export default function RequestDetailsAndComparePage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.requestId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [request, setRequest] = useState<ClientRequest | null>(null);
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);
  const [existingVariation, setExistingVariation] = useState<Variation | null>(null);
  const [comparison, setComparison] = useState<ScopeComparisonResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drawingsRef, setDrawingsRef] = useState('');
  const [specsRef, setSpecsRef] = useState('');
  const [overrideClassifications, setOverrideClassifications] = useState<Record<number, string>>({});

  // Load initial request and project data
  useEffect(() => {
    async function loadData() {
      if (!requestId) return;
      try {
        setLoading(true);
        setError(null);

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
        setDrawingsRef(foundProj.drawings_reference || '');
        setSpecsRef(foundProj.specs_reference || '');

        const scopes = await dataStore.getScopeItems(foundProj.id);
        setScopeItems(scopes);

        // Check for existing variation created from this request
        const allVars = await dataStore.getVariations();
        const existing = allVars.find((v) => v.client_request_id === requestId);
        setExistingVariation(existing || null);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error loading client request details.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [requestId]);

  // Run Gemini Scope Comparison
  const runComparison = async () => {
    if (!request || !project) return;

    if (scopeItems.length === 0) {
      setError('No baseline BOQ items uploaded yet. Please upload original quotation items first.');
      return;
    }

    setComparing(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/compare-scope', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientRequest: request.request_text,
          boqItems: scopeItems,
          projectId: project.id,
          contractType: project.contract_type || 'remeasurable',
          drawingsReference: drawingsRef,
          specsReference: specsRef,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to compare scope with BOQ items.');
      }

      setComparison(data.comparison);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error running scope comparison.';
      setError(message);
    } finally {
      setComparing(false);
    }
  };

  // Helper for UI colors required:
  // Green: Already Included
  // Yellow: Needs Clarification
  // Red: Potential Additional Work
  // Blue: Quantity or Specification Change
  const getClassificationBadge = (classification: string) => {
    const c = classification.toLowerCase();
    if (c.includes('already_included') || c.includes('already included')) {
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-2.5 py-1 rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Already Included
        </span>
      );
    }
    if (c.includes('potential_additional_work') || c.includes('potential additional work')) {
      return (
        <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold px-2.5 py-1 rounded-full">
          <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
          Potential Additional Work
        </span>
      );
    }
    if (c.includes('quantity_or_specification_change') || c.includes('quantity or spec') || c.includes('quantity or specification change')) {
      return (
        <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold px-2.5 py-1 rounded-full">
          <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
          Quantity or Specification Change
        </span>
      );
    }
    // Yellow default for Needs Clarification
    return (
      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-full">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        Needs Clarification
      </span>
    );
  };

  const isVariationAllowed = (classification: string) => {
    const c = classification.toLowerCase();
    return (
      c.includes('potential_additional_work') ||
      c.includes('potential additional work') ||
      c.includes('quantity_or_specification_change') ||
      c.includes('quantity or specification change')
    );
  };

  if (loading) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-3">
        <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500">Loading client request details...</p>
      </div>
    );
  }

  if (!request || !project) {
    return (
      <div className="py-16 text-center max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Request Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">This client request does not exist or has been removed.</p>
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
    <div className="max-w-5xl mx-auto space-y-6 pb-16 px-4">
      {/* Breadcrumb / Back button */}
      <Link
        href={`/projects/${project.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {project.project_name}
      </Link>

      {/* Main Request Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Client Request
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-medium">
                {formatIndianDateTime(request.request_date)}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              &ldquo;{request.request_text}&rdquo;
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Project: <strong className="text-slate-700">{project.project_name}</strong> • Client: {project.client_name}
            </p>
          </div>

          <button
            onClick={runComparison}
            disabled={comparing}
            className="self-start sm:self-center shrink-0 inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all shadow-xs"
          >
            <Sparkles className="w-4 h-4 text-brand-400" />
            {comparing ? 'Analyzing with Gemini...' : 'Run Scope Comparison'}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Contract Type + Drawings & Specs Reference Inputs */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase text-slate-400">Contract Type</span>
            <span className="text-xs font-bold text-slate-800 mt-0.5">
              {project.contract_type === 'lump_sum' ? 'Lump sum (Strict BOQ)' : 'Remeasurable (BOQ rates)'}
            </span>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Drawings Reference (Optional)
            </label>
            <input
              type="text"
              value={drawingsRef}
              onChange={(e) => setDrawingsRef(e.target.value)}
              placeholder="e.g. DWG-A-204 Rev 3"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Specs Reference (Optional)
            </label>
            <input
              type="text"
              value={specsRef}
              onChange={(e) => setSpecsRef(e.target.value)}
              placeholder="e.g. SPEC-09210 Gypsum"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Two Column Layout: Comparison Result & Relevant Original BOQ Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Comparison Result (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-600" />
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  AI Scope Comparison Result
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                  AI suggestion, human decision
                </span>
              </div>
              {comparison && (
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  Confidence: {comparison.confidence.toUpperCase()}
                </span>
              )}
            </div>

            {comparing ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-700">
                  Gemini analyzing request against {scopeItems.length} BOQ items...
                </p>
                <p className="text-[11px] text-slate-400">
                  Checking contract clauses, units, and scope specifications.
                </p>
              </div>
            ) : !comparison ? (
              <div className="py-12 text-center space-y-3 px-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">No comparison run yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click &ldquo;Run Scope Comparison&rdquo; above to classify this request as Already Included, Potential Additional Work, Quantity Change, or Needs Clarification.
                </p>
                <button
                  onClick={runComparison}
                  className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Run Scope Comparison
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Overall Summary */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900 block mb-1">Overall Assessment:</span>
                  {comparison.overall_summary}
                </div>

                {/* Classified Items */}
                <div className="space-y-3">
                  {comparison.classified_items.map((item, idx) => {
                    const matchedBOQ = scopeItems.find((s) => s.id === item.boq_item_id);
                    const effectiveClassification = overrideClassifications[idx] || item.classification;
                    const isOverridden = Boolean(overrideClassifications[idx] && overrideClassifications[idx] !== item.classification);
                    const canCreateVar = isVariationAllowed(effectiveClassification);

                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 shadow-2xs space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {item.boq_item_name || 'Project Work Scope'}
                          </span>
                          <div className="flex items-center gap-2">
                            {isOverridden && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                Contractor Overridden
                              </span>
                            )}
                            {getClassificationBadge(effectiveClassification)}
                          </div>
                        </div>

                        {/* Contractor Override Dropdown (D5) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/80">
                          <span className="font-semibold text-slate-600">
                            Override AI Classification:
                          </span>
                          <select
                            value={effectiveClassification}
                            onChange={(e) =>
                              setOverrideClassifications((prev) => ({
                                ...prev,
                                [idx]: e.target.value,
                              }))
                            }
                            className="px-2 py-1 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                          >
                            <option value="Already Included">Already Included (A)</option>
                            <option value="Potential Additional Work">Potential Additional Work (B)</option>
                            <option value="Quantity or Specification Change">Quantity or Specification Change (C)</option>
                            <option value="Needs Clarification">Needs Clarification (D)</option>
                          </select>
                        </div>

                        {/* Reason in simple contractor-friendly language */}
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700">
                          <strong className="text-slate-900 block mb-0.5">Reason:</strong>
                          <p className="leading-relaxed">{item.reasoning}</p>
                        </div>

                        {/* Relevant BOQ / Drawing / Spec reference */}
                        {(item.reference_detail || matchedBOQ) && (
                          <div className="text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/60">
                            <span>
                              <strong className="text-amber-900">{item.reference_source || 'BOQ'} Reference:</strong>{' '}
                              {item.reference_detail || matchedBOQ?.item_name}
                            </span>
                            {matchedBOQ && (
                              <span className="font-mono text-[11px] text-slate-700">
                                {matchedBOQ.quantity} {matchedBOQ.unit} @ {formatINR(matchedBOQ.unit_rate)}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Suggested quantity */}
                        {item.suggested_additional_quantity && (
                          <p className="text-xs text-slate-600 font-medium">
                            Suggested additional quantity:{' '}
                            <span className="text-slate-900 font-bold">
                              {item.suggested_additional_quantity} {item.suggested_unit || 'units'}
                            </span>
                          </p>
                        )}

                        {/* Clarification questions if any */}
                        {item.needs_clarification_questions && item.needs_clarification_questions.length > 0 && (
                          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200 text-xs text-yellow-800 space-y-1">
                            <span className="font-bold flex items-center gap-1">
                              <HelpCircle className="w-3.5 h-3.5 text-yellow-600" />
                              Questions to clarify with client:
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                              {item.needs_clarification_questions.map((q, qIdx) => (
                                <li key={qIdx}>{q}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Mandatory contractor review warning / Demo guardrail */}
                        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-amber-800 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            <strong>AI suggestion — contractor review required.</strong> Verify measurements, rates, and site conditions before generating client approval order.
                          </span>
                        </div>

                        {/* Create Variation button or View Existing button to prevent duplicates */}
                        <div className="pt-2 flex items-center justify-end">
                          {existingVariation ? (
                            <Link
                              href={`/projects/${project.id}/variations/${existingVariation.id}`}
                              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs"
                            >
                              <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                              View Existing Variation (Already Created)
                            </Link>
                          ) : canCreateVar ? (
                            <button
                              type="button"
                              onClick={() => {
                                const params = new URLSearchParams();
                                params.set('classification', effectiveClassification);
                                if (isOverridden) params.set('aiOverridden', '1');
                                params.set('aiOriginal', item.classification);
                                if (item.boq_item_id) params.set('boqItemId', item.boq_item_id);
                                if (item.boq_item_name) params.set('title', `${item.boq_item_name} - Additional Work`);
                                if (item.reasoning) params.set('description', item.reasoning);
                                if (item.suggested_additional_quantity) params.set('qty', String(item.suggested_additional_quantity));
                                if (item.suggested_unit) params.set('unit', item.suggested_unit);
                                // If we have a matched BOQ item, pass its rate
                                const matchedItem = scopeItems.find((s) => s.id === item.boq_item_id);
                                if (matchedItem) params.set('rate', String(matchedItem.unit_rate));
                                if (item.reference_detail) params.set('ref', item.reference_detail);
                                router.push(`/requests/${requestId}/variation/new?${params.toString()}`);
                              }}
                              className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              Create Variation
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="Variation creation is only enabled for Potential Additional Work or Quantity/Specification Changes"
                              className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-400 cursor-not-allowed font-semibold text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              Create Variation (Not Eligible)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Relevant Original BOQ Items (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-slate-600" />
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Original BOQ Items ({scopeItems.length})
                </h2>
              </div>
              <Link
                href={`/projects/${project.id}/boq`}
                className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                View Full BOQ
              </Link>
            </div>

            <p className="text-[11px] text-slate-500">
              These contract items form the baseline against which extra verbal work is audited.
            </p>

            {scopeItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No BOQ items uploaded for this project.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {scopeItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors text-xs space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 leading-snug">
                        #{idx + 1} {item.item_name}
                      </span>
                      <span className="font-mono text-slate-800 font-semibold shrink-0">
                        {formatINR(item.total_amount)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-slate-500">
                      <span>Location: {item.location || 'Site General'}</span>
                      <span>
                        Qty: {item.quantity} {item.unit} @ {formatINR(item.unit_rate)}
                      </span>
                    </div>

                    {item.specification && (
                      <p className="text-[10px] text-slate-400 line-clamp-1 italic">
                        {item.specification}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
