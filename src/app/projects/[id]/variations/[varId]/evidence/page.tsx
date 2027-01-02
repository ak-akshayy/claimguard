'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  ArrowLeft,
  Upload,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Download,
  Lock,
  FileText,
  Receipt,
  ChevronRight,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import {
  Project,
  Variation,
  VariationFile,
  ScopeItem,
  EvidenceStage,
  BillingStatus,
} from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import {
  submitCompletionFormAction,
  updateBillingStatusAction,
} from '@/app/actions/contractor-actions';

export default function EvidenceUploadPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const variationId = params.varId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [variation, setVariation] = useState<Variation | null>(null);
  const [scopeItem, setScopeItem] = useState<ScopeItem | null>(null);
  const [files, setFiles] = useState<VariationFile[]>([]);
  const [stage, setStage] = useState<EvidenceStage>('after');
  const [uploading, setUploading] = useState(false);

  // Progressive disclosure accordions
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [openRecord, setOpenRecord] = useState<'boq' | 'versions' | 'billing' | null>('billing');

  // Completion & Billing Form
  const [completionDate, setCompletionDate] = useState('');
  const [finalQuantity, setFinalQuantity] = useState<number>(0);
  const [finalAmount, setFinalAmount] = useState<number>(0);
  const [contractorConfirmed, setContractorConfirmed] = useState(false);
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    if (!variationId || !projectId) return;
    const [proj, v, fList] = await Promise.all([
      dataStore.getProject(projectId),
      dataStore.getVariation(variationId),
      dataStore.getVariationFiles(variationId),
    ]);
    setProject(proj);
    setVariation(v);
    setFiles(fList);

    if (v) {
      setCompletionDate(v.completion_date || new Date().toISOString().split('T')[0]);
      setFinalQuantity(v.final_quantity ?? v.additional_quantity ?? 0);
      setFinalAmount(v.final_amount ?? v.total_amount ?? 0);
      setContractorConfirmed(
        Boolean(v.contractor_confirmed_completion) || v.status?.toLowerCase() === 'completed'
      );
      if (v.scope_item_id && proj) {
        const scopes = await dataStore.getScopeItems(proj.id);
        setScopeItem(scopes.find((s) => s.id === v.scope_item_id) || null);
      }
    }
  };

  useEffect(() => {
    loadAll();
  }, [projectId, variationId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0 || !variation) return;
    e.target.value = '';

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    for (const selected of selectedFiles) {
      if (!allowedMimeTypes.includes(selected.type.toLowerCase())) {
        setError('Only JPG, PNG, and WEBP formats are accepted.');
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setError('File exceeds maximum 5 MB limit.');
        return;
      }
    }

    if (stage === 'after') {
      const currentAfter = files.filter((f) => f.evidence_stage === 'after').length;
      if (currentAfter + selectedFiles.length > 5) {
        setError('Maximum 5 completion photographs allowed.');
        return;
      }
    }

    setUploading(true);
    setError(null);
    try {
      for (const selected of selectedFiles) {
        await new Promise<void>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = async () => {
            await dataStore.uploadVariationFile(variation.id, {
              url: reader.result as string,
              type: selected.type,
              stage,
              name: selected.name,
            });
            resolve();
          };
          reader.onerror = reject;
          reader.readAsDataURL(selected);
        });
      }
      await loadAll();
      setMessage(`${selectedFiles.length} evidence photo(s) uploaded.`);
    } catch (err) {
      console.error(err);
      setError('Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddSampleAfterPhoto = async () => {
    if (!variation) return;
    setUploading(true);
    setError(null);
    try {
      await dataStore.uploadVariationFile(variation.id, {
        url: '/images/varytrail/renovation-interior.jpg',
        type: 'image/jpeg',
        stage: 'after',
        name: 'Completion_Work_Finished.jpg',
      });
      await loadAll();
      setMessage('Sample completion photograph added.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCompletionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variation) return;
    setSavingCompletion(true);
    setError(null);
    try {
      const res = await submitCompletionFormAction(variation.id, {
        completion_date: completionDate,
        final_quantity: Number(finalQuantity),
        final_amount: Number(finalAmount),
        contractor_confirmed_completion: contractorConfirmed,
      });
      if (!res.success) {
        setError(res.error || 'Failed to save completion details.');
      } else {
        setMessage('Completion record and final bill saved.');
        await loadAll();
      }
    } finally {
      setSavingCompletion(false);
    }
  };

  const handleBillingChange = async (newStatus: BillingStatus) => {
    if (!variation) return;
    const res = await updateBillingStatusAction(variation.id, newStatus);
    if (res.success) {
      await loadAll();
      setMessage(`Billing status updated to ${newStatus}.`);
    }
  };

  if (!variation || !project) {
    return (
      <div className="bg-white rounded-3xl border border-[#EFEAE2] py-20 text-center text-xs text-slate-500">
        Loading Evidence &amp; Claim workspace...
      </div>
    );
  }

  const score = variation.completion_readiness_score ?? 0;
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (Math.min(100, Math.max(0, score)) / 100) * ringCircumference;
  const isApproved =
    variation.approval_status?.toLowerCase() === 'approved' ||
    variation.client_decision?.toLowerCase() === 'approved';
  const afterPhotos = files.filter((f) => f.evidence_stage === 'after');
  const beforePhotos = files.filter((f) => f.evidence_stage === 'before' || f.evidence_stage === 'during');
  const billingOptions: BillingStatus[] = [
    'Not Billed',
    'Billed',
    'Partially Paid',
    'Paid',
    'Payment Disputed',
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link
          href={`/projects/${projectId}/variations/${variation.id}`}
          className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Variation Manage
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-bold">Evidence &amp; Claim</span>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="font-bold">Dismiss</button>
        </div>
      )}
      {message && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage(null)} className="font-bold">Dismiss</button>
        </div>
      )}

      {/* 1. TOP READINESS BAR */}
      <div className="bg-white rounded-3xl border border-[#EFEAE2] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r={ringRadius} fill="none" stroke="#EFEAE2" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke={score >= 90 ? '#10b981' : '#F97316'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute text-[11px] font-extrabold text-slate-900">{score}%</span>
            </div>

            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Completion Readiness: {score}%
              </h1>
              <button
                type="button"
                onClick={() => setShowBreakdown((prev) => !prev)}
                aria-expanded={showBreakdown}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600 mt-0.5"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showBreakdown ? 'rotate-180 text-brand-600' : ''}`}
                />
                {showBreakdown ? 'Hide calculation' : 'How is this calculated?'}
              </button>
            </div>
          </div>

          <Link
            href={`/projects/${projectId}/variations/${variation.id}/claim-pdf`}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs transition-colors shrink-0"
          >
            <Download className="w-4 h-4" />
            Download Claim PDF
          </Link>
        </div>

        {showBreakdown && (
          <div className="pt-3 border-t border-[#EFEAE2] space-y-2 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: 'Approved Version', pts: 25, ok: isApproved },
                { label: 'After Photos', pts: 25, ok: afterPhotos.length > 0 },
                { label: 'Completion Date', pts: 15, ok: Boolean(variation.completion_date) },
                { label: 'Contractor Sign-off', pts: 15, ok: Boolean(variation.contractor_confirmed_completion) },
                { label: 'Final Qty & Amt', pts: 20, ok: Boolean(variation.final_amount && variation.final_amount > 0) },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-xl p-2 border ${
                    item.ok
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                      : 'bg-[#FAF7F2] border-[#EFEAE2] text-slate-500'
                  }`}
                >
                  <p className="font-bold text-[11px]">{item.label}</p>
                  <p className="text-[10px] font-semibold">{item.ok ? `+${item.pts}` : `0 / ${item.pts}`}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Readiness scores measure documentation completeness only, not legal enforceability.
            </p>
          </div>
        )}
      </div>

      {/* 2. TRACEABLE RECORD STACK */}
      <div className="bg-white rounded-3xl border border-[#EFEAE2] divide-y divide-[#EFEAE2] overflow-hidden shadow-2xs">
        {/* 01. Original BOQ Reference */}
        <div>
          <button
            type="button"
            onClick={() => setOpenRecord((prev) => (prev === 'boq' ? null : 'boq'))}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2]/60 transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
              <FileText className="w-4 h-4 text-brand-500" />
              01. Original BOQ Reference
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openRecord === 'boq' ? 'rotate-180' : ''}`} />
          </button>
          {openRecord === 'boq' && (
            <div className="px-5 pb-4 text-xs text-slate-600 space-y-1">
              <p>
                <strong>Project:</strong> {project.project_name} ({project.contract_type === 'lump_sum' ? 'Lump Sum' : 'Remeasurable BOQ'})
              </p>
              <p>
                <strong>Matched BOQ Item:</strong>{' '}
                {scopeItem
                  ? `${scopeItem.item_name} — ${scopeItem.quantity} ${scopeItem.unit} @ ${formatINR(scopeItem.unit_rate)}`
                  : 'No direct BOQ match'}
              </p>
            </div>
          )}
        </div>

        {/* 02. All Variation Versions & Approval Locks */}
        <div>
          <button
            type="button"
            onClick={() => setOpenRecord((prev) => (prev === 'versions' ? null : 'versions'))}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2]/60 transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
              <Lock className="w-4 h-4 text-emerald-600" />
              02. Variation Versions &amp; Approval Locks (v{variation.current_version || 1})
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openRecord === 'versions' ? 'rotate-180' : ''}`} />
          </button>
          {openRecord === 'versions' && (
            <div className="px-5 pb-4 text-xs text-slate-600 space-y-2">
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">
                    Current v{variation.current_version || 1} — {variation.approval_status}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {variation.client_decision_at
                      ? `Client decision recorded on ${formatIndianDateTime(variation.client_decision_at)}`
                      : 'Awaiting client sign-off'}
                  </p>
                </div>
                <span className="font-extrabold text-slate-900">{formatINR(variation.total_amount)}</span>
              </div>
              {(variation.version_history || []).map((vh) => (
                <div key={vh.version} className="rounded-2xl bg-slate-50 border border-[#EFEAE2] p-3 flex items-center justify-between opacity-80">
                  <div>
                    <p className="font-bold text-slate-700">Archived v{vh.version} ({vh.approval_status})</p>
                    <p className="text-[11px] text-slate-500">{vh.note || 'Previous locked snapshot'}</p>
                  </div>
                  <span className="font-bold text-slate-700">{formatINR(vh.total_amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 03. Final Bill Calculation & Billing Status */}
        <div>
          <button
            type="button"
            onClick={() => setOpenRecord((prev) => (prev === 'billing' ? null : 'billing'))}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2]/60 transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
              <Receipt className="w-4 h-4 text-brand-500" />
              03. Final Bill Calculation &amp; Contractor Sign-off
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openRecord === 'billing' ? 'rotate-180' : ''}`} />
          </button>
          {openRecord === 'billing' && (
            <form onSubmit={handleSaveCompletionForm} className="px-5 pb-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Completion Date</label>
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] bg-[#FAF7F2]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Final Quantity ({variation.unit})</label>
                  <input
                    type="number"
                    step="0.01"
                    value={finalQuantity}
                    onChange={(e) => setFinalQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] bg-[#FAF7F2]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Final Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={finalAmount}
                    onChange={(e) => setFinalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] bg-[#FAF7F2]"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contractorConfirmed}
                    onChange={(e) => setContractorConfirmed(e.target.checked)}
                    className="w-4 h-4 accent-brand-500 rounded"
                  />
                  Work completion confirmed by contractor
                </label>

                <button
                  type="submit"
                  disabled={savingCompletion}
                  className="px-5 py-2.5 rounded-full bg-navy-900 hover:bg-slate-800 text-white font-bold text-xs"
                >
                  {savingCompletion ? 'Saving...' : 'Save Final Bill'}
                </button>
              </div>

              <div className="pt-3 border-t border-[#EFEAE2] flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-700 mr-1">Billing Status:</span>
                {billingOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleBillingChange(opt)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
                      variation.billing_status === opt
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-[#FAF7F2] text-slate-600 border-[#EFEAE2] hover:border-brand-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </form>
          )}
        </div>
      </div>

      {/* 3. COMPLETION EVIDENCE UPLOADER */}
      <div className="bg-white rounded-3xl border border-[#EFEAE2] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-500" />
              Completion Work Photographs
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload up to 5 completion photos (JPG, PNG, WEBP • max 5 MB each) before exporting the final PDF.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddSampleAfterPhoto}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 bg-[#FFF3E8] hover:bg-[#FFE4CC] text-[#EA580C] border border-[#FFD8B8] text-xs font-bold px-3.5 py-2 rounded-full transition-colors self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Add Demo Photo
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-700">Stage:</span>
          {(['after', 'during', 'before'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStage(s)}
              className={`px-3.5 py-1.5 rounded-full font-bold capitalize transition-colors ${
                stage === s
                  ? 'bg-navy-900 text-white'
                  : 'bg-[#FAF7F2] text-slate-600 border border-[#EFEAE2]'
              }`}
            >
              {s} work
            </button>
          ))}
        </div>

        <div className="border-2 border-dashed border-[#DFD8CE] hover:border-brand-400 rounded-3xl p-7 text-center bg-[#FAF7F2]/60 transition-colors">
          <input
            type="file"
            id="evidence-file-input"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="evidence-file-input" className="cursor-pointer flex flex-col items-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-[#FFF3E8] text-brand-600 flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </span>
            <span className="text-sm font-bold text-slate-900">
              {uploading ? 'Uploading Photos...' : `Click to Upload ${stage.toUpperCase()} Work Photos`}
            </span>
            <span className="text-xs text-slate-500">
              Supports multiple JPG, PNG, WEBP images (max 5 MB each)
            </span>
          </label>
        </div>

        {/* Before / After Preview Grid */}
        {files.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
            {files.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl overflow-hidden border border-[#EFEAE2] bg-[#FAF7F2] relative aspect-square"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.file_url} alt={f.file_name} className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-slate-900/80 p-2 text-white">
                  <span className="text-[10px] font-bold capitalize block">{f.evidence_stage} work</span>
                  <span className="text-[9px] text-slate-300 truncate block">
                    {formatIndianDateTime(f.uploaded_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-[#EFEAE2] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Before/During: {beforePhotos.length} • After Completion: {afterPhotos.length}
          </span>
          <button
            type="button"
            onClick={() => router.push(`/projects/${projectId}/variations/${variation.id}`)}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save &amp; Return to Variation
          </button>
        </div>
      </div>
    </div>
  );
}
