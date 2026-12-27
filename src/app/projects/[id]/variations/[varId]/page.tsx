'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileCheck2,
  ArrowLeft,
  Share2,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  Camera,
  FileText,
  AlertTriangle,
  Receipt,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Building,
  User,
  Check,
  Upload,
  Image as ImageIcon,
  Calendar,
  AlertCircle,
  X,
  FileBadge,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import {
  Project,
  Variation,
  ScopeItem,
  VariationFile,
  VariationEvent,
  BillingStatus,
  ApprovalStepRole,
  ApprovalStepDecision,
  InstructionChannel,
} from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { getNoticeStatus, getApprovalChain, getWaitingOnLabel } from '@/lib/notice-utils';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';
import {
  generateApprovalLinkAction,
  submitCompletionFormAction,
  updateBillingStatusAction,
  uploadCompletionEvidenceAction,
} from '@/app/actions/contractor-actions';

export default function VariationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = (params.id as string) || '';
  const variationId = (params.varId as string) || (params.variationId as string) || '';

  const [project, setProject] = useState<Project | null>(null);
  const [variation, setVariation] = useState<Variation | null>(null);
  const [scopeItem, setScopeItem] = useState<ScopeItem | null>(null);
  const [files, setFiles] = useState<VariationFile[]>([]);
  const [events, setEvents] = useState<VariationEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Link copy state
  const [copied, setCopied] = useState(false);
  const [generatingToken, setGeneratingToken] = useState(false);

  // Completion Form State
  const [completionDate, setCompletionDate] = useState('');
  const [finalQuantity, setFinalQuantity] = useState<number>(0);
  const [finalAmount, setFinalAmount] = useState<number>(0);
  const [contractorConfirmed, setContractorConfirmed] = useState(false);
  const [savingCompletion, setSavingCompletion] = useState(false);

  // Evidence Upload State
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Governance & Multi-step Approval State
  const [stepComment, setStepComment] = useState('');
  const [reviewerName, setReviewerName] = useState('Rajesh Kumar');
  const [editingNoticeDays, setEditingNoticeDays] = useState<number>(28);
  const [editingNoticeDate, setEditingNoticeDate] = useState<string>('');
  const [instBy, setInstBy] = useState('');
  const [instChannel, setInstChannel] = useState<InstructionChannel>('whatsapp');
  const [instText, setInstText] = useState('');

  // Approval Lock & Versioning (v1 -> v2)
  const [showReviseForm, setShowReviseForm] = useState(false);
  const [revTitle, setRevTitle] = useState('');
  const [revDesc, setRevDesc] = useState('');
  const [revQty, setRevQty] = useState<number>(1);
  const [revUnit, setRevUnit] = useState('');
  const [revRate, setRevRate] = useState<number>(0);
  const [revNote, setRevNote] = useState('');

  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load variation first
      const v = await dataStore.getVariation(variationId);
      if (!v) {
        setLoading(false);
        return;
      }

      const pId = projectId || v.project_id;
      const [proj, fList, eList] = await Promise.all([
        dataStore.getProject(pId),
        dataStore.getVariationFiles(variationId),
        dataStore.getVariationEvents(variationId),
      ]);

      setProject(proj);
      setVariation(v);
      setFiles(fList);
      setEvents(eList);

      // Sync client decision from server demo token store if approved in a separate browser/device
      if (v.approval_token && !v.client_decision && !(await dataStore.hasLiveAuthUser())) {
        try {
          const syncRes = await fetch(`/api/approval/${v.approval_token}`);
          if (syncRes.ok) {
            const syncData = await syncRes.json();
            if (syncData?.variation?.client_decision) {
              const synced = await dataStore.updateVariation(v.id, {
                client_decision: syncData.variation.client_decision,
                client_decision_at: syncData.variation.client_decision_at,
                client_comment: syncData.variation.client_comment,
                approval_status: syncData.variation.approval_status,
                status: syncData.variation.status,
                approved_version: syncData.variation.approved_version,
                approval_chain: syncData.variation.approval_chain,
              });
              if (synced) setVariation(synced);
            }
          }
        } catch {
          // ignore sync errors
        }
      }

      // Set initial completion form values from variation
      setCompletionDate(
        v.completion_date || new Date().toISOString().split('T')[0]
      );
      setFinalQuantity(v.final_quantity ?? v.additional_quantity ?? 0);
      setFinalAmount(v.final_amount ?? v.total_amount ?? 0);
      setContractorConfirmed(
        Boolean(v.contractor_confirmed_completion) ||
        v.status?.toLowerCase() === 'completed'
      );
      setEditingNoticeDays(v.notice_deadline_days ?? 28);
      setEditingNoticeDate(
        (v.notice_date || v.created_at || new Date().toISOString()).split('T')[0]
      );
      setReviewerName(v.reviewed_confirmed_by || 'Rajesh Kumar');
      setRevTitle(v.title || '');
      setRevDesc(v.description || '');
      setRevQty(v.additional_quantity ?? 1);
      setRevUnit(v.unit || '');
      setRevRate(v.unit_rate ?? 0);

      if (v.scope_item_id && proj) {
        const scopes = await dataStore.getScopeItems(proj.id);
        const matched = scopes.find((s) => s.id === v.scope_item_id);
        setScopeItem(matched || null);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to load variation details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (variationId) loadAll();
  }, [variationId, projectId]);

  const handleGenerateApprovalLink = async () => {
    if (!variation?.instruction?.text) {
      setError('Written instruction is required before sending for approval. Record instruction below first.');
      return;
    }
    if (!variation?.reviewed_confirmed_by) {
      setError('Human confirmation required: confirm "Reviewed and confirmed by [name]" before sending.');
      return;
    }
    try {
      setGeneratingToken(true);
      setError(null);
      let tokenGenerated = false;
      try {
        const result = await generateApprovalLinkAction(variationId);
        if (result.success) tokenGenerated = true;
      } catch {
        // Server action may not see browser localStorage in demo mode
      }

      if (!tokenGenerated && !(await dataStore.hasLiveAuthUser())) {
        await dataStore.generateApprovalToken(variationId);
        tokenGenerated = true;
      }

      if (!tokenGenerated) {
        setError('Failed to generate approval link.');
        return;
      }
      setSuccessMessage('Secure 7-day client approval link generated successfully.');
      await loadAll();
    } catch (e) {
      console.error(e);
      setError('Error generating approval link.');
    } finally {
      setGeneratingToken(false);
    }
  };

  const approvalUrl = variation?.approval_token
    ? typeof window !== 'undefined'
      ? `${window.location.origin}/approve/${variation.approval_token}`
      : `/approve/${variation.approval_token}`
    : '';

  const handleCopyLink = () => {
    if (!approvalUrl) return;
    navigator.clipboard.writeText(approvalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const isApproved =
    variation?.approval_status?.toLowerCase() === 'approved' ||
    variation?.client_decision?.toLowerCase() === 'approved' ||
    variation?.client_decision?.toLowerCase() === 'approve';

  // Completion form submit
  const handleSaveCompletionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variation) return;

    setSavingCompletion(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await submitCompletionFormAction(variation.id, {
        completion_date: completionDate,
        final_quantity: Number(finalQuantity),
        final_amount: Number(finalAmount),
        contractor_confirmed_completion: contractorConfirmed,
      });

      if (!res.success) {
        setError(res.error || 'Failed to update completion details.');
      } else {
        setSuccessMessage('Completion record saved. Readiness scores updated.');
        await loadAll();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating completion details.';
      setError(msg);
    } finally {
      setSavingCompletion(false);
    }
  };

  // Multiple image upload handler
  const handleMultipleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0 || !variation) return;

    // Reset input so change event triggers again if needed
    e.target.value = '';

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

    // Validate type and size
    for (const f of selectedFiles) {
      if (!allowedMimeTypes.includes(f.type.toLowerCase())) {
        setError(`File "${f.name}" has invalid format. Only JPG, PNG, and WEBP files are accepted.`);
        return;
      }
      if (f.size > maxSizeBytes) {
        setError(`File "${f.name}" exceeds 5 MB. Each image must be under 5 MB.`);
        return;
      }
    }

    const currentAfterCount = files.filter((f) => f.evidence_stage === 'after').length;
    if (currentAfterCount + selectedFiles.length > 5) {
      setError(
        `Maximum 5 completion photographs allowed. You already have ${currentAfterCount} photo(s). Adding ${selectedFiles.length} would exceed the limit.`
      );
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const photoPayload = await Promise.all(
        selectedFiles.map((file) => {
          return new Promise<{ dataUrl: string; type: string; name: string; size: number }>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                dataUrl: reader.result as string,
                type: file.type,
                name: file.name,
                size: file.size,
              });
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        })
      );

      const res = await uploadCompletionEvidenceAction(variation.id, photoPayload);
      if (!res.success) {
        setError(res.error || 'Failed to upload completion evidence.');
      } else {
        setSuccessMessage(
          `Successfully uploaded ${selectedFiles.length} completion photo(s). Completion Evidence Readiness score updated to ${res.newScore}%.`
        );
        await loadAll();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error uploading images.';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  // Billing status change handler
  const handleBillingChange = async (newStatus: BillingStatus) => {
    if (!variation) return;
    try {
      const res = await updateBillingStatusAction(variation.id, newStatus);
      if (res.success) {
        await loadAll();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveNoticeSettings = async () => {
    if (!variation) return;
    const updated = await dataStore.updateVariation(variation.id, {
      notice_date: editingNoticeDate ? new Date(editingNoticeDate).toISOString() : variation.notice_date,
      notice_deadline_days: Number(editingNoticeDays) || 28,
    });
    if (updated) {
      setVariation(updated);
      setSuccessMessage('Claim notice deadline updated.');
    }
  };

  const handleRecordInstruction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variation || !instBy.trim() || !instText.trim()) return;
    const updated = await dataStore.updateVariation(variation.id, {
      instruction: {
        instructed_by: instBy.trim(),
        instructed_at: new Date().toISOString(),
        channel: instChannel,
        text: instText.trim(),
      },
    });
    if (updated) {
      await dataStore.recordEvent(variation.id, 'instruction_recorded', {
        by: instBy.trim(),
        channel: instChannel,
      });
      setVariation(updated);
      setSuccessMessage('Written instruction recorded. You can now send for approval.');
      await loadAll();
    }
  };

  const handleHumanConfirm = async () => {
    if (!variation || !reviewerName.trim()) return;
    const now = new Date().toISOString();
    const updated = await dataStore.updateVariation(variation.id, {
      reviewed_confirmed_by: reviewerName.trim(),
      reviewed_confirmed_at: now,
    });
    if (updated) {
      await dataStore.recordEvent(variation.id, 'human_confirmed', {
        reviewed_by: reviewerName.trim(),
      });
      setVariation(updated);
      setSuccessMessage(`Reviewed and confirmed by ${reviewerName.trim()}.`);
      await loadAll();
    }
  };

  const handleApprovalStepDecision = async (
    role: ApprovalStepRole,
    decision: Exclude<ApprovalStepDecision, 'pending'>
  ) => {
    if (!variation) return;
    const now = new Date().toISOString();
    const currentChain = getApprovalChain(variation);
    const nextVersion =
      decision === 'request_revision'
        ? (variation.current_version || 1) + 1
        : variation.current_version || 1;

    const updatedChain = currentChain.map((step) =>
      step.role === role
        ? {
            ...step,
            decision,
            decided_by: step.label,
            timestamp: now,
            comment: stepComment.trim() || null,
            version: variation.current_version || 1,
          }
        : step
    );

    const allApproved = updatedChain.every((s) => s.decision === 'approve');
    const anyRejected = updatedChain.some((s) => s.decision === 'reject');
    const anyRevision = updatedChain.some((s) => s.decision === 'request_revision');

    const updated = await dataStore.updateVariation(variation.id, {
      approval_chain: updatedChain,
      current_version: nextVersion,
      approval_status: allApproved
        ? 'Approved'
        : anyRejected
          ? 'Rejected'
          : anyRevision
            ? 'Revision Requested'
            : 'Pending',
      status: allApproved
        ? 'Approved'
        : anyRejected
          ? 'Rejected'
          : anyRevision
            ? 'Revision Requested'
            : 'Awaiting Approval',
      approved_version: allApproved ? nextVersion : variation.approved_version,
      client_decision: allApproved ? 'Approved' : anyRejected ? 'Rejected' : anyRevision ? 'Revision Requested' : variation.client_decision,
      client_decision_at: allApproved || anyRejected || anyRevision ? now : variation.client_decision_at,
    });

    if (updated) {
      await dataStore.recordEvent(variation.id, `${role}_${decision}`, {
        role,
        decision,
        comment: stepComment.trim(),
        version: variation.current_version || 1,
      });
      setStepComment('');
      setVariation(updated);
      setSuccessMessage(`${role.replace('_', ' ')} decision (${decision.replace('_', ' ')}) recorded.`);
      await loadAll();
    }
  };

  const handleReviseVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variation) return;
    const total = (Number(revQty) || 0) * (Number(revRate) || 0);
    if (total <= 0) {
      setError('Quantity and unit rate must be greater than zero.');
      return;
    }
    const updated = await dataStore.reviseVariationVersion(
      variation.id,
      {
        title: revTitle.trim() || variation.title,
        description: revDesc.trim(),
        additional_quantity: Number(revQty),
        unit: revUnit.trim() || variation.unit || 'units',
        unit_rate: Number(revRate),
        total_amount: total,
        note: revNote.trim() || undefined,
      },
      reviewerName || 'Contractor'
    );
    if (updated) {
      setShowReviseForm(false);
      setRevNote('');
      setVariation(updated);
      setSuccessMessage(`Created v${updated.current_version}. Previous approved version locked in history; fresh approval is required.`);
      await loadAll();
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">Loading variation order...</p>
      </div>
    );
  }

  if (!variation || !project) {
    return (
      <div className="py-16 text-center max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h2 className="text-lg font-bold text-slate-900">Variation Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          This variation does not exist or you do not have permission to view it.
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

  const completionPhotos = files.filter((f) => f.evidence_stage === 'after');
  const beforePhotos = files.filter(
    (f) => f.evidence_stage === 'before' || f.evidence_stage === 'quotation' || f.evidence_stage === 'boq'
  );

  const billingOptions: BillingStatus[] = [
    'Not Billed',
    'Billed',
    'Partially Paid',
    'Paid',
    'Payment Disputed',
  ];

  return (
    <div className="space-y-6 pb-8 w-full">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/projects" className="hover:text-slate-900">
          Projects
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/projects/${project.id}`} className="hover:text-slate-900 font-medium">
          {project.project_name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-800 font-semibold truncate">{variation.title}</span>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Variation Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded">
                VO-{variation.id.slice(-6).toUpperCase()} • v{variation.current_version || 1}
              </span>
              {isApproved && (
                <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Locked (Approved v{variation.approved_version || variation.current_version || 1})
                </span>
              )}
              <StatusBadge status={variation.approval_status} size="sm" />
              <StatusBadge status={variation.status} size="sm" />
              <StatusBadge status={variation.billing_status} size="sm" />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {variation.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              {variation.description}
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-xs font-semibold text-slate-400 block uppercase">
              Total Variation Claim
            </span>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {formatINR(variation.total_amount)}
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {variation.additional_quantity} {variation.unit} @ {formatINR(variation.unit_rate)}
            </span>
          </div>
        </div>

        {/* Dual Readiness Scores (Core Feature) */}
        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              VaryTrail Readiness Scores
            </span>
            <span className="text-[11px] text-slate-500">
              Contractual & Evidence Audit Assessment
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ReadinessBar
              label="1. Pre-Work Approval Readiness"
              score={variation.pre_work_readiness_score}
              type="pre_work"
            />
            <ReadinessBar
              label="2. Completion Evidence Readiness"
              score={variation.completion_readiness_score}
              type="completion"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Note: Readiness scores measure documentation completeness only, not legal enforceability.
          </p>
        </div>

        {/* Approval Lock & Version Revision Controls (H1 / H2 / H3) */}
        {(isApproved || (variation.version_history && variation.version_history.length > 0)) && (
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
                  Version Control &amp; Approval Lock (Current: v{variation.current_version || 1})
                </span>
                <span className="text-[11px] text-slate-500">
                  {isApproved
                    ? 'Approved version is immutable. Editing scope, quantity, or price creates a new version requiring fresh client approval.'
                    : 'Previous approved versions are preserved in immutable history below.'}
                </span>
              </div>
              {isApproved && (
                <button
                  type="button"
                  onClick={() => setShowReviseForm(!showReviseForm)}
                  className="px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                >
                  {showReviseForm ? 'Cancel Revision' : `Edit Price / Scope (Create v${(variation.current_version || 1) + 1})`}
                </button>
              )}
            </div>

            {showReviseForm && (
              <form onSubmit={handleReviseVersion} className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                <span className="text-xs font-bold text-amber-900 block">
                  Create Revision v{(variation.current_version || 1) + 1} (Locks v{variation.current_version || 1} &amp; resets approval)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Variation title"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={revNote}
                    onChange={(e) => setRevNote(e.target.value)}
                    placeholder="Reason for revision (e.g. Updated quantity)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    required
                    value={revQty}
                    onChange={(e) => setRevQty(Number(e.target.value))}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={revUnit}
                    onChange={(e) => setRevUnit(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="number"
                    step="any"
                    min="1"
                    required
                    value={revRate}
                    onChange={(e) => setRevRate(Number(e.target.value))}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    New Total: {formatINR((Number(revQty) || 0) * (Number(revRate) || 0))}
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    Save as v{(variation.current_version || 1) + 1} &amp; Request Re-Approval
                  </button>
                </div>
              </form>
            )}

            {variation.version_history && variation.version_history.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-600 block">Archived Versions:</span>
                {variation.version_history.map((vh) => (
                  <div key={vh.version} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>v{vh.version}</strong> ({vh.approval_status}) — {vh.additional_quantity} {vh.unit} @ {formatINR(vh.unit_rate)} = <strong>{formatINR(vh.total_amount)}</strong>
                    </span>
                    <span className="text-slate-400">{formatIndianDateTime(vh.updated_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Requirement 3: 8-Stage Audit Lifecycle Timeline */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-600" />
              Variation Claim Lifecycle Audit Timeline
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              8-Stage Verification Track
            </span>
          </div>

          {/* Timeline Grid (Desktop & Mobile Responsive) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {[
              {
                step: 1,
                name: 'Request Created',
                done: Boolean(variation.client_request_id),
                status: variation.client_request_id ? 'Logged' : 'Direct',
              },
              {
                step: 2,
                name: 'Scope Compared',
                done: Boolean(variation.ai_classification) || Boolean(variation.scope_item_id),
                status: variation.ai_classification ? 'AI Audited' : 'Verified',
              },
              {
                step: 3,
                name: 'Variation Created',
                done: true,
                status: 'Created',
              },
              {
                step: 4,
                name: 'Approval Sent',
                done: Boolean(variation.approval_token),
                status: variation.approval_token ? 'Link Active' : 'Pending',
              },
              {
                step: 5,
                name: 'Client Approved',
                done: isApproved,
                status: isApproved ? 'Accepted' : 'Awaiting',
              },
              {
                step: 6,
                name: 'Work Completed',
                done: variation.status?.toLowerCase() === 'completed' || Boolean(variation.contractor_confirmed_completion),
                status: variation.status?.toLowerCase() === 'completed' || Boolean(variation.contractor_confirmed_completion) ? 'Done' : 'Execution',
              },
              {
                step: 7,
                name: 'Evidence Uploaded',
                done: completionPhotos.length > 0,
                status: completionPhotos.length > 0 ? `${completionPhotos.length} Photo(s)` : 'Pending',
              },
              {
                step: 8,
                name: 'PDF Generated',
                done: isApproved,
                status: isApproved ? 'Ready' : 'Locked',
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                  item.done
                    ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                    : 'bg-slate-50/70 border-slate-200 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      item.done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.done ? '✓' : item.step}
                  </span>
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      item.done
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <div>
                  <h4 className="text-[11px] font-bold leading-tight truncate">
                    {item.name}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Commercial & Scope Comparison Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-800 block">
              Pricing Specification
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Classification:</span>
                <span className="font-semibold text-slate-800">
                  {variation.contractor_classification}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Additional Quantity:</span>
                <span className="font-semibold text-slate-800">
                  {variation.additional_quantity} {variation.unit}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Agreed Unit Rate:</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  {formatINR(variation.unit_rate)} / {variation.unit}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {variation.rate_source === 'contract_boq'
                      ? 'Contract BOQ Rate'
                      : variation.ai_suggested_rate
                        ? 'AI Suggestion'
                        : 'Confirmed Rate'}
                  </span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 text-[11px] text-slate-600">
                <span>Formula:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {variation.additional_quantity} {variation.unit} × {formatINR(variation.unit_rate)} = {formatINR(variation.total_amount)}
                </span>
              </div>
              <div className="flex justify-between py-1 font-bold">
                <span className="text-slate-800">Approved Claim Amount:</span>
                <span className="text-brand-700">{formatINR(variation.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2 bg-slate-50/50">
            <span className="text-xs font-bold text-slate-800 block">
              Baseline Contract Scope Comparison
            </span>
            {scopeItem ? (
              <div className="space-y-1.5 text-xs text-slate-600">
                <p>
                  Linked to original BOQ item: <strong>{scopeItem.item_name}</strong>
                </p>
                <p className="text-[11px] text-slate-500">
                  Contract base: {scopeItem.quantity} {scopeItem.unit} @ {formatINR(scopeItem.unit_rate)} (Total {formatINR(scopeItem.total_amount)})
                </p>
                <p className="text-[11px] text-slate-700 bg-white p-2 rounded-lg border border-slate-200">
                  Original spec: {scopeItem.specification || 'Standard execution spec'}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                This is a brand new scope item not included in original BOQ. 100% additional billable work.
              </p>
            )}
          </div>
        </div>

        {/* Written Instruction, Notice Deadline & Multi-Step Approval Chain */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 1. Written Instruction & Human Confirmation Gate */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                1. Written Instruction Record
              </span>
              {variation.instruction?.text ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Recorded ({variation.instruction.channel.toUpperCase()})
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  Missing — Blocks Approval Send
                </span>
              )}
            </div>

            {variation.instruction?.text ? (
              <div className="text-xs text-slate-700 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <p>
                  <strong>From:</strong> {variation.instruction.instructed_by} •{' '}
                  <span className="text-slate-500">{formatIndianDateTime(variation.instruction.instructed_at)}</span>
                </p>
                <p className="italic text-slate-800">&ldquo;{variation.instruction.text}&rdquo;</p>
                {variation.instruction.photo_name && (
                  <p className="text-[11px] text-slate-500">Attachment: {variation.instruction.photo_name}</p>
                )}
              </div>
            ) : (
              <form onSubmit={handleRecordInstruction} className="space-y-2 bg-rose-50/40 p-3 rounded-xl border border-rose-200">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Who instructed?"
                    value={instBy}
                    onChange={(e) => setInstBy(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <select
                    value={instChannel}
                    onChange={(e) => setInstChannel(e.target.value as InstructionChannel)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="site">Site</option>
                    <option value="verbal">Verbal</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Instruction text..."
                  value={instText}
                  onChange={(e) => setInstText(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <button
                  type="submit"
                  className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                >
                  Save Instruction
                </button>
              </form>
            )}

            {/* Human Final Decision Gate */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              {variation.reviewed_confirmed_by ? (
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Reviewed and confirmed by {variation.reviewed_confirmed_by}
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2 w-full">
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Reviewer name"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleHumanConfirm}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                  >
                    Confirm Human Review
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Claim Notice Deadline Tracker */}
          {(() => {
            const notice = getNoticeStatus(
              variation.notice_date || variation.created_at,
              variation.notice_deadline_days,
              variation.approval_status
            );
            return (
              <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-600" />
                    Claim Notice Deadline Tracker
                  </span>
                  <span title={notice.tooltip} className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${notice.badgeClass}`}>
                    {notice.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{notice.tooltip}</p>
                <div className="grid grid-cols-2 gap-2.5 items-end">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Notice Date
                    </label>
                    <input
                      type="date"
                      value={editingNoticeDate}
                      onChange={(e) => setEditingNoticeDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Deadline (Days)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={editingNoticeDays}
                        onChange={(e) => setEditingNoticeDays(Number(e.target.value) || 28)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleSaveNoticeSettings}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shrink-0"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Multi-Step Approval Chain: Consultant -> Project Manager -> Client */}
        {(() => {
          const chain = getApprovalChain(variation);
          const waitingOn = getWaitingOnLabel(chain);
          return (
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Multi-Step Approval Chain (v{variation.current_version || 1})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Route: Consultant → Project Manager → Client
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200">
                  {waitingOn}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {chain.map((step, idx) => {
                  const isStepApproved = step.decision === 'approve';
                  const isStepRejected = step.decision === 'reject';
                  const isStepRevision = step.decision === 'request_revision';
                  const prevApproved = idx === 0 || chain[idx - 1].decision === 'approve';

                  return (
                    <div
                      key={step.role}
                      className={`p-3.5 rounded-xl border space-y-2 ${
                        isStepApproved
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : isStepRejected
                            ? 'bg-rose-50/60 border-rose-200'
                            : isStepRevision
                              ? 'bg-amber-50/60 border-amber-200'
                              : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          {idx + 1}. {step.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                          {step.decision.replace('_', ' ')}
                        </span>
                      </div>

                      {step.timestamp ? (
                        <div className="text-[11px] text-slate-600 space-y-0.5">
                          <p>Date: {formatIndianDateTime(step.timestamp)}</p>
                          <p>Doc Version: v{step.version}</p>
                          {step.comment && <p className="italic">&ldquo;{step.comment}&rdquo;</p>}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-[11px] text-slate-500">
                            {prevApproved ? 'Ready for review' : 'Waiting for previous step'}
                          </p>
                          {prevApproved && (
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleApprovalStepDecision(step.role, 'approve')}
                                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApprovalStepDecision(step.role, 'request_revision')}
                                className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold"
                              >
                                Revision
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApprovalStepDecision(step.role, 'reject')}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={stepComment}
                onChange={(e) => setStepComment(e.target.value)}
                placeholder="Optional step review comment (applied when clicking Approve / Revision / Reject above)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
              />
            </div>
          );
        })()}

        {/* Evidence Pack Order Checklist */}
        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
            Standard Evidence Pack Order
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px]">
            {[
              { n: '1. Written Instruction', ok: Boolean(variation.instruction?.text) },
              { n: '2. BOQ / Drawing / Spec Ref', ok: Boolean(variation.matched_reference || scopeItem) },
              { n: '3. Dated Before & After Photos', ok: files.length > 0 },
              { n: '4. Approval History', ok: getApprovalChain(variation).some((s) => s.decision === 'approve') },
              { n: '5. Final Amount', ok: Boolean(variation.final_amount ?? variation.total_amount) },
            ].map((ev) => (
              <div
                key={ev.n}
                className={`p-2 rounded-lg border font-medium ${
                  ev.ok ? 'bg-white border-emerald-200 text-emerald-800' : 'bg-white/60 border-slate-200 text-slate-500'
                }`}
              >
                {ev.ok ? '✓ ' : '○ '}
                {ev.n}
              </div>
            ))}
          </div>
        </div>

        {/* Client Approval Link Box */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-amber-500/5 border border-amber-200/80 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-brand-600" />
                Secure Client Approval Link (7-Day Validity)
              </h3>
              <p className="text-xs text-slate-600">
                Clients can tap to Approve, Request Revision, or Reject without needing any login.
              </p>
            </div>

            {variation.approval_token ? (
              <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
                Link Active • Expires in 7 Days
              </span>
            ) : (
              <button
                onClick={handleGenerateApprovalLink}
                disabled={generatingToken}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors"
              >
                {generatingToken ? 'Generating...' : 'Generate Approval Link'}
              </button>
            )}
          </div>

          {variation.approval_token && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-amber-200">
                <input
                  type="text"
                  readOnly
                  value={approvalUrl}
                  className="flex-1 bg-transparent border-none text-xs text-slate-800 font-mono focus:outline-none px-2"
                />
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg border border-brand-200 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `VaryTrail Variation Approval (${project.project_name}): "${variation.title}" — ${formatINR(variation.total_amount)}. Please review & approve here: ${approvalUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
                >
                  WhatsApp
                </a>
                <Link
                  href={`/approve/${variation.approval_token}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Test Portal
                </Link>
              </div>

              {/* Client Decision Audit Card */}
              {variation.client_decision && (
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    variation.client_decision === 'Approved'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : variation.client_decision === 'Rejected'
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-orange-50 border-orange-200 text-orange-800'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Client Decision: {variation.client_decision}</span>
                    <span>Signed: {formatIndianDateTime(variation.client_decision_at)}</span>
                  </div>
                  {variation.client_comment && (
                    <p className="text-[11px] italic mt-1">&ldquo;{variation.client_comment}&rdquo;</p>
                  )}
                  <p className="text-[10px] opacity-75 font-mono">
                    Signed Version: v{variation.approved_version}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SECTION 1 & 2: Work Completion Evidence Upload & Completion Form */}
        <div className="p-5 sm:p-6 bg-slate-50/70 rounded-2xl border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5 text-teal-600" />
                Completion Evidence & Sign-Off
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lock in commercial entitlement and boost Completion Readiness to 100%.
              </p>
            </div>
            {isApproved ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Client Approved • Ready for Completion
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Awaiting Client Approval
              </span>
            )}
          </div>

          {/* Requirement 1: Upload Completion Evidence Section (Only show if approval_status = approved) */}
          {isApproved ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-teal-600" />
                    Upload Completion Evidence Photographs
                  </h3>
                  <p className="text-xs text-slate-500">
                    Maximum 5 photographs • Max 5 MB each • JPG, PNG, WEBP accepted
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                  {completionPhotos.length} / 5 Photos Uploaded
                </span>
              </div>

              {/* Upload Input Area */}
              {completionPhotos.length < 5 ? (
                <div className="border-2 border-dashed border-slate-300 hover:border-teal-500/80 rounded-2xl p-6 text-center bg-white transition-colors">
                  <input
                    type="file"
                    id="completion-multi-upload"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleMultipleImageUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="completion-multi-upload"
                    className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                      <Camera className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">
                        {uploading ? 'Processing & Uploading...' : 'Select or Capture Completion Photos'}
                      </span>
                      <span className="text-xs text-slate-500 block mt-0.5">
                        Select multiple images (up to {5 - completionPhotos.length} more)
                      </span>
                    </div>
                  </label>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Maximum limit of 5 completion photographs reached.</span>
                </div>
              )}

              {/* Uploaded Photos Grid */}
              {completionPhotos.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Completion Photos ({completionPhotos.length})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {completionPhotos.map((f, i) => (
                      <div
                        key={f.id}
                        className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-square shadow-2xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={f.file_url}
                          alt={f.file_name || 'Completion photo'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent p-2 text-white">
                          <span className="text-[10px] font-bold block truncate">
                            #{i + 1} {f.file_name}
                          </span>
                          <span className="text-[9px] text-slate-300 block">
                            {formatIndianDateTime(f.uploaded_at)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Completion Evidence Upload Locked
              </span>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Per contractual audit standards, completion photographs can only be submitted once the client has officially approved the variation order via the secure sign-off link.
              </p>
            </div>
          )}

          {/* Requirement 2: Completion Form */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-brand-600" />
                Work Completion & Final Commercial Sign-off Form
              </h3>
              <p className="text-xs text-slate-500">
                Record exact execution date, final measured quantity, and final claim billing value.
              </p>
            </div>

            <form onSubmit={handleSaveCompletionForm} className="space-y-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Completion Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Final Measured Quantity ({variation.unit}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    required
                    value={finalQuantity}
                    onChange={(e) => {
                      const q = Number(e.target.value);
                      setFinalQuantity(q);
                      setFinalAmount(q * (variation.unit_rate || 0));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Final Claim Amount (₹ INR) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="1"
                    required
                    value={finalAmount}
                    onChange={(e) => setFinalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Contractor Completion Confirmation Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/60 transition-colors">
                  <input
                    type="checkbox"
                    checked={contractorConfirmed}
                    onChange={(e) => setContractorConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 block">
                      Contractor Work Completion Confirmation
                    </span>
                    <span className="text-slate-500 text-[11px] leading-relaxed">
                      I confirm that all works described under this variation claim have been fully executed on-site in accordance with approved specifications.
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingCompletion}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-brand-400" />
                  {savingCompletion ? 'Saving Completion...' : 'Save & Certify Completion'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Existing Before Photos Section (if any) */}
        {beforePhotos.length > 0 && (
          <div className="space-y-2 pt-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Pre-Work / Baseline Photographs ({beforePhotos.length})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {beforePhotos.map((f, i) => (
                <div
                  key={f.id}
                  className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-square shadow-2xs"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={f.file_url}
                    alt={f.file_name || 'Before photo'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/90 to-transparent p-2 text-white">
                    <span className="text-[10px] font-bold block truncate">
                      Before #{i + 1} {f.file_name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 4 & 5: Billing Status & Generate Evidence-to-Claim PDF */}
        <div className="pt-6 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Requirement 5: Billing Status (Not Billed, Billed, Partially Paid, Paid, Payment Disputed) */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-700 block">
              Contract Billing Status:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {billingOptions.map((bStatus) => {
                const isSelected =
                  variation.billing_status?.toLowerCase() === bStatus.toLowerCase() ||
                  (bStatus === 'Not Billed' && variation.billing_status === 'Unbilled') ||
                  (bStatus === 'Not Billed' && variation.billing_status === 'not_billed');
                return (
                  <button
                    key={bStatus}
                    type="button"
                    onClick={() => handleBillingChange(bStatus)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {bStatus}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Requirement 4: Generate Evidence-to-Claim PDF Button */}
          <div>
            {isApproved ? (
              <Link
                href={`/projects/${project.id}/variations/${variation.id}/claim-pdf`}
                className="w-full sm:w-auto bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all active:scale-98"
              >
                <FileBadge className="w-4 h-4" />
                Generate Evidence-to-Claim PDF
              </Link>
            ) : (
              <button
                type="button"
                disabled
                title="Generate Evidence-to-Claim PDF is only enabled when variation is approved by client"
                className="w-full sm:w-auto bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed font-bold text-xs px-5 py-3 rounded-xl flex items-center justify-center gap-2"
              >
                <FileBadge className="w-4 h-4 text-slate-400" />
                Generate Claim PDF (Requires Approval)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
