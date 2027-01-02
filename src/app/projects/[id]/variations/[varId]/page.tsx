'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  FileCheck2,
  FileText,
  Lock,
  MessageSquare,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import {
  Project,
  Variation,
  ScopeItem,
  VariationFile,
  VariationEvent,
  ApprovalStepRole,
  ApprovalStepDecision,
  InstructionChannel,
} from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { getNoticeStatus, getApprovalChain, getWaitingOnLabel } from '@/lib/notice-utils';
import { StatusBadge } from '@/components/StatusBadge';
import { generateApprovalLinkAction } from '@/app/actions/contractor-actions';

type LifecycleStep = 'instruction' | 'scope' | 'approval' | 'completion';
type ApprovalRouteMode = 'single' | 'multi';

export default function VariationDetailsPage() {
  const params = useParams();
  const projectId = (params.id as string) || '';
  const variationId = (params.varId as string) || (params.variationId as string) || '';

  const [project, setProject] = useState<Project | null>(null);
  const [variation, setVariation] = useState<Variation | null>(null);
  const [scopeItem, setScopeItem] = useState<ScopeItem | null>(null);
  const [files, setFiles] = useState<VariationFile[]>([]);
  const [events, setEvents] = useState<VariationEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Progressive disclosure states
  const [showReadinessBreakdown, setShowReadinessBreakdown] = useState(false);
  const [activeStepDrawer, setActiveStepDrawer] = useState<LifecycleStep | null>(null);
  const [showRecordDrawer, setShowRecordDrawer] = useState(false);
  const [showDeadlineEditor, setShowDeadlineEditor] = useState(false);
  const [showReviseModal, setShowReviseModal] = useState(false);
  const [routeMode, setRouteMode] = useState<ApprovalRouteMode>('single');

  // Action states
  const [copied, setCopied] = useState(false);
  const [generatingToken, setGeneratingToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form states
  const [stepComment, setStepComment] = useState('');
  const [reviewerName, setReviewerName] = useState('Rajesh Kumar');
  const [editingNoticeDays, setEditingNoticeDays] = useState<number>(28);
  const [editingNoticeDate, setEditingNoticeDate] = useState<string>('');
  const [instBy, setInstBy] = useState('');
  const [instChannel, setInstChannel] = useState<InstructionChannel>('whatsapp');
  const [instText, setInstText] = useState('');

  // Next version form state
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

      if (v.approval_chain && v.approval_chain.some((s) => s.decision !== 'pending')) {
        setRouteMode('multi');
      }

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
      setError('Written instruction is required before sending for approval. Click "View Record" to log it first.');
      setShowRecordDrawer(true);
      return;
    }
    if (!variation?.reviewed_confirmed_by) {
      setError('Human confirmation required: confirm "Reviewed and confirmed by [name]" inside View Record first.');
      setShowRecordDrawer(true);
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
        // Fallback for local demo mode
      }

      if (!tokenGenerated && !(await dataStore.hasLiveAuthUser())) {
        await dataStore.generateApprovalToken(variationId);
        tokenGenerated = true;
      }

      if (!tokenGenerated) {
        setError('Failed to generate approval link.');
        return;
      }
      setSuccessMessage('Secure 7-day client approval link generated.');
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

  const handleSaveNoticeSettings = async () => {
    if (!variation) return;
    const updated = await dataStore.updateVariation(variation.id, {
      notice_date: editingNoticeDate ? new Date(editingNoticeDate).toISOString() : variation.notice_date,
      notice_deadline_days: Number(editingNoticeDays) || 28,
    });
    if (updated) {
      setVariation(updated);
      setShowDeadlineEditor(false);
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
      setSuccessMessage('Written instruction recorded.');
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
      client_decision: allApproved
        ? 'Approved'
        : anyRejected
          ? 'Rejected'
          : anyRevision
            ? 'Revision Requested'
            : variation.client_decision,
      client_decision_at:
        allApproved || anyRejected || anyRevision ? now : variation.client_decision_at,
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
      setSuccessMessage(`${role.replace('_', ' ')} decision recorded.`);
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
      setShowReviseModal(false);
      setRevNote('');
      setVariation(updated);
      setSuccessMessage(
        `Created v${updated.current_version}. Previous approved version locked in history; fresh approval is required.`
      );
      await loadAll();
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#EFEAE2] py-24 text-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">Loading variation details...</p>
      </div>
    );
  }

  if (!variation || !project) {
    return (
      <div className="py-16 text-center max-w-md mx-auto bg-white rounded-3xl border border-[#EFEAE2] p-8 shadow-2xs">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h2 className="text-lg font-bold text-slate-900">Variation Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          This variation does not exist or you do not have permission to view it.
        </p>
        <Link
          href="/projects"
          className="mt-4 inline-block bg-brand-500 text-white text-xs font-semibold px-5 py-2.5 rounded-full"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  const isApproved =
    variation.approval_status?.toLowerCase() === 'approved' ||
    variation.client_decision?.toLowerCase() === 'approved' ||
    variation.client_decision?.toLowerCase() === 'approve';
  const isCompleted =
    variation.status?.toLowerCase() === 'completed' ||
    Boolean(variation.contractor_confirmed_completion);
  const completionPhotos = files.filter((f) => f.evidence_stage === 'after');
  const beforePhotos = files.filter(
    (f) => f.evidence_stage === 'before' || f.evidence_stage === 'quotation' || f.evidence_stage === 'boq'
  );
  const noticeInfo = getNoticeStatus(
    variation.notice_date || variation.created_at,
    variation.notice_deadline_days,
    variation.approval_status
  );
  const approvalChain = getApprovalChain(variation);
  const waitingLabel = getWaitingOnLabel(approvalChain);

  const preScore = variation.pre_work_readiness_score ?? 0;
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (Math.min(100, Math.max(0, preScore)) / 100) * ringCircumference;

  const currentVersion = variation.current_version || 1;
  const voCode = `VO-${variation.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase()} · v${currentVersion}`;
  const evidenceHref = `/projects/${project.id}/variations/${variation.id}/evidence`;
  const pdfHref = `/projects/${project.id}/variations/${variation.id}/claim-pdf`;

  const whatsappText = encodeURIComponent(
    `Hello ${project.client_name}, please review & approve the variation "${variation.title}" (${formatINR(
      variation.total_amount
    )}) for ${project.project_name}: ${approvalUrl}`
  );

  const lifecycleSteps: {
    id: LifecycleStep;
    title: string;
    subtitle: string;
    done: boolean;
    active: boolean;
  }[] = [
    {
      id: 'instruction',
      title: 'Instruction Logged',
      subtitle: variation.instruction?.text
        ? `${variation.instruction.channel.toUpperCase()} • ${variation.instruction.instructed_by}`
        : 'Pending instruction',
      done: Boolean(variation.instruction?.text),
      active: !variation.instruction?.text,
    },
    {
      id: 'scope',
      title: 'Scope Matched',
      subtitle: scopeItem ? `BOQ: ${scopeItem.item_name}` : variation.contractor_classification || 'AI + Human Check',
      done: Boolean(variation.contractor_classification || variation.ai_classification),
      active: Boolean(variation.instruction?.text) && !variation.contractor_classification,
    },
    {
      id: 'approval',
      title: 'Client Approval',
      subtitle: isApproved
        ? `Locked (Approved v${variation.approved_version || currentVersion})`
        : variation.approval_token
          ? 'Link sent • Pending'
          : 'Awaiting link',
      done: isApproved,
      active: Boolean(variation.instruction?.text) && !isApproved,
    },
    {
      id: 'completion',
      title: 'Work Completed',
      subtitle: isCompleted
        ? `${completionPhotos.length} photo(s) • Verified`
        : `${completionPhotos.length} photo(s) uploaded`,
      done: isCompleted && completionPhotos.length > 0,
      active: isApproved && !(isCompleted && completionPhotos.length > 0),
    },
  ];

  return (
    <div className="w-full space-y-5 pb-14">
      {/* Feedback Banners */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span className="font-medium">{error}</span>
          <button type="button" onClick={() => setError(null)} className="font-bold text-rose-700">
            Dismiss
          </button>
        </div>
      )}
      {successMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-3">
          <span className="font-medium">{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage(null)} className="font-bold text-emerald-700">
            Dismiss
          </button>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 min-w-0">
        <Link
          href={`/projects/${project.id}`}
          aria-label="Back to project"
          className="w-7 h-7 rounded-full bg-white border border-[#EFEAE2] flex items-center justify-center text-slate-700 hover:border-brand-300 transition-colors shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
        <Link href="/projects" className="hover:text-slate-900 font-medium">
          Projects
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <Link href={`/projects/${project.id}`} className="hover:text-slate-900 font-medium truncate max-w-[180px]">
          {project.project_name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-bold truncate">{variation.title}</span>
      </div>

      {/* 1. TOP HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {variation.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold tracking-wide px-3 py-1 rounded-full bg-white border border-[#EFEAE2] text-slate-700">
              {voCode}
            </span>
            <StatusBadge status={variation.approval_status} size="sm" />
            <StatusBadge status={variation.status} size="sm" />
            <StatusBadge status={variation.billing_status} size="sm" />
            {isApproved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Lock className="w-3 h-3" />
                Locked (Approved v{variation.approved_version || currentVersion})
              </span>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowReviseModal(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-slate-800 border border-[#EFEAE2] text-xs font-bold px-4 py-2.5 rounded-full shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
            {isApproved ? `Edit Price / Scope (v${currentVersion + 1})` : `Create Next Version (v${currentVersion + 1})`}
          </button>

          <Link
            href={evidenceHref}
            className="min-h-[42px] inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs transition-colors"
          >
            Evidence &amp; Claim Page
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. COMPACT READINESS & VALUE STRIP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Pre-Work Approval Readiness */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EFEAE2] p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    preScore >= 100
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {preScore >= 100 ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                </span>
                <p className="text-sm sm:text-base font-extrabold text-slate-900">
                  Pre-Work Approval Readiness: {preScore}%
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowReadinessBreakdown((prev) => !prev)}
                aria-expanded={showReadinessBreakdown}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600 transition-colors"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showReadinessBreakdown ? 'rotate-180 text-brand-600' : ''
                  }`}
                />
                {showReadinessBreakdown ? 'Hide breakdown' : 'How is this calculated?'}
              </button>
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="#EFEAE2"
                  strokeWidth="4"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke={preScore >= 90 ? '#10b981' : '#F97316'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute text-[11px] font-extrabold text-slate-900">
                {preScore}%
              </span>
            </div>
          </div>

          {!isApproved && (
            <p className="mt-2.5 text-[11px] font-semibold text-amber-700 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3 py-1.5">
              Client approval is pending. This variation is not yet approved.
            </p>
          )}

          {showReadinessBreakdown && (
            <div className="mt-4 pt-3.5 border-t border-[#EFEAE2] space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { label: 'BOQ Compare', pts: 20, ok: Boolean(variation.ai_classification || variation.contractor_classification) },
                  { label: 'Scope & Qty', pts: 20, ok: Boolean(variation.additional_quantity && variation.additional_quantity > 0) },
                  { label: 'Price Recorded', pts: 20, ok: Boolean(variation.total_amount && variation.total_amount > 0) },
                  { label: 'Before Photo', pts: 10, ok: beforePhotos.length > 0 || Boolean(variation.instruction?.photo_url) },
                  { label: 'Client Approval', pts: 30, ok: isApproved },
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

        {/* Right: Total Variation Value */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EFEAE2] p-5 shadow-2xs flex flex-col justify-center">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Total Variation Value</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {formatINR(variation.total_amount)}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 text-right">
            {variation.additional_quantity} {variation.unit} @ {formatINR(variation.unit_rate)} / {variation.unit}
            {scopeItem ? ' • Contract BOQ Rate Applied' : ' • Contractor Confirmed'}
          </p>
        </div>
      </div>

      {/* 3. INTERACTIVE 4-STEP LIFECYCLE CYCLE */}
      <div className="bg-white rounded-3xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {lifecycleSteps.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              onClick={() =>
                setActiveStepDrawer((prev) => (prev === step.id ? null : step.id))
              }
              className={`text-left rounded-2xl p-3.5 border transition-all flex items-start gap-3 ${
                activeStepDrawer === step.id
                  ? 'bg-[#FFF3E8] border-brand-400 shadow-2xs'
                  : 'bg-[#FAF7F2]/60 border-[#EFEAE2] hover:border-brand-300'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  step.done
                    ? 'bg-emerald-500 text-white'
                    : step.active
                      ? 'bg-brand-500 text-white'
                      : 'bg-white border border-[#EFEAE2] text-slate-400'
                }`}
              >
                {step.done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{step.title}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{step.subtitle}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Step Popover Detail */}
        {activeStepDrawer && (
          <div className="mt-4 pt-4 border-t border-[#EFEAE2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            {activeStepDrawer === 'instruction' && (
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Step 1: Written Instruction Proof</p>
                <p className="text-slate-600">
                  {variation.instruction?.text
                    ? `"${variation.instruction.text}" — ${variation.instruction.instructed_by} via ${variation.instruction.channel}`
                    : 'No written instruction recorded yet.'}
                </p>
              </div>
            )}
            {activeStepDrawer === 'scope' && (
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Step 2: Scope &amp; Contract Rate Match</p>
                <p className="text-slate-600">
                  Classification: <strong>{variation.contractor_classification || variation.ai_classification || 'Pending'}</strong> •{' '}
                  {variation.reviewed_confirmed_by
                    ? `Confirmed by ${variation.reviewed_confirmed_by}`
                    : 'Awaiting human confirmation'}
                </p>
              </div>
            )}
            {activeStepDrawer === 'approval' && (
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Step 3: Client Approval Status</p>
                <p className="text-slate-600">
                  {isApproved
                    ? `Approved (${variation.client_decision_at ? formatIndianDateTime(variation.client_decision_at) : 'Signed'}) • Version ${variation.approved_version || currentVersion} locked`
                    : variation.approval_token
                      ? `Approval link active (${waitingLabel})`
                      : 'Generate an approval link below to send to client.'}
                </p>
              </div>
            )}
            {activeStepDrawer === 'completion' && (
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Step 4: Completion Evidence</p>
                <p className="text-slate-600">
                  {completionPhotos.length} completion photo(s) uploaded • Completion Readiness: {variation.completion_readiness_score ?? 0}%
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveStepDrawer(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 self-start sm:self-center shrink-0"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* 4. TWO-COLUMN MAIN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Before vs. After Scope Comparison */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EFEAE2] p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              Before vs. After Scope Comparison
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EFEAE2] text-slate-600">
              Visual Proof
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-stretch">
            {/* Original Contract Base */}
            <div className="md:col-span-5 rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Original Contract Base
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {scopeItem ? scopeItem.item_name : 'Original BOQ Reference'}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {scopeItem
                    ? `Base Scope: ${scopeItem.quantity} ${scopeItem.unit} @ ${formatINR(scopeItem.unit_rate)} / ${scopeItem.unit}`
                    : project.drawings_reference || 'No direct BOQ match — priced as new item'}
                </p>
                {scopeItem?.specification && (
                  <p className="text-[11px] text-slate-500">{scopeItem.specification}</p>
                )}
              </div>

              {beforePhotos[0] ? (
                <div className="relative h-24 rounded-xl overflow-hidden border border-[#EFEAE2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={beforePhotos[0].file_url}
                    alt="Before work site"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="h-24 rounded-xl border border-dashed border-[#DFD8CE] bg-white flex items-center justify-center text-[11px] text-slate-400 px-3 text-center">
                  Original BOQ / Drawing Baseline
                </div>
              )}
            </div>

            {/* Center Delta Pill */}
            <div className="md:col-span-1 flex items-center justify-center py-1">
              <div className="rounded-xl bg-brand-500 text-white px-2.5 py-2 text-center shadow-xs">
                <span className="text-[11px] font-extrabold block whitespace-nowrap">
                  +{variation.additional_quantity} {variation.unit}
                </span>
                <span className="text-[9px] text-white/85 block">Expansion</span>
              </div>
            </div>

            {/* Variation Revision */}
            <div className="md:col-span-5 rounded-2xl bg-[#FFF7F0] border border-[#FFD8B8] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 block">
                  Variation Revision (v{currentVersion})
                </span>
                <p className="text-sm font-bold text-slate-900">{variation.title}</p>
                <p className="text-xs text-slate-700">
                  {variation.additional_quantity} {variation.unit} @ {formatINR(variation.unit_rate)} / {variation.unit}
                </p>
                <p className="text-sm font-extrabold text-brand-600">
                  Impact: +{formatINR(variation.total_amount)}
                </p>
              </div>

              <div className="relative h-24 rounded-xl overflow-hidden border border-[#FFD8B8]">
                {completionPhotos[0] ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={completionPhotos[0].file_url}
                    alt="Completion preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src="/images/hero-renovation.jpg"
                    alt={variation.title}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#EFEAE2] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              {scopeItem
                ? `Matched to BOQ Item (${scopeItem.item_name}) • Contract rate applied`
                : 'AI suggestion, human decision • Contractor reviewed'}
            </span>
            <Link href={evidenceHref} className="font-bold text-brand-600 hover:text-brand-700">
              Add Completion Photos →
            </Link>
          </div>
        </div>

        {/* RIGHT: Instruction, Approvals & Smart Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Written Instruction Proof Card */}
          <div className="bg-white rounded-3xl border border-[#EFEAE2] p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Written Instruction Proof</h3>
              <button
                type="button"
                onClick={() => setShowRecordDrawer(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
              >
                View Record
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            {variation.instruction?.text ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold text-slate-900 capitalize">
                    {variation.instruction.channel}
                  </span>
                  <span>• {variation.instruction.instructed_by}</span>
                </div>
                <p className="text-xs text-slate-700 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-3 italic">
                  &ldquo;{variation.instruction.text}&rdquo;
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-3.5 text-xs text-amber-800 flex items-center justify-between gap-2">
                <span>Written instruction is missing.</span>
                <button
                  type="button"
                  onClick={() => setShowRecordDrawer(true)}
                  className="font-bold underline shrink-0"
                >
                  Record Now
                </button>
              </div>
            )}
          </div>

          {/* Approval Route & Settings */}
          <div className="bg-white rounded-3xl border border-[#EFEAE2] p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Approval Route &amp; Settings</h3>
              <span className="text-[11px] font-semibold text-slate-500">v{currentVersion}</span>
            </div>

            {/* Route Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2]">
              <button
                type="button"
                onClick={() => setRouteMode('single')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                  routeMode === 'single'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Single Client
              </button>
              <button
                type="button"
                onClick={() => setRouteMode('multi')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                  routeMode === 'multi'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Consultant → PM → Client
              </button>
            </div>

            {/* Multi-stage progressive controls */}
            {routeMode === 'multi' && (
              <div className="space-y-2.5 pt-1">
                <p className="text-[11px] font-semibold text-slate-500">{waitingLabel}</p>
                <div className="space-y-2">
                  {approvalChain.map((step) => (
                    <div
                      key={step.role}
                      className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">{step.label}</p>
                        <p className="text-[10px] text-slate-500 capitalize">{step.decision.replace('_', ' ')}</p>
                      </div>
                      {step.decision === 'pending' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleApprovalStepDecision(step.role, 'approve')}
                            className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApprovalStepDecision(step.role, 'request_revision')}
                            className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold"
                          >
                            Revise
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Approval Link Generation or Active Link */}
            {!variation.approval_token ? (
              <button
                type="button"
                onClick={handleGenerateApprovalLink}
                disabled={generatingToken}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-xs font-bold rounded-full shadow-xs transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {generatingToken ? 'Generating Link...' : 'Generate Approval Link'}
              </button>
            ) : (
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-800 truncate">
                  {isApproved
                    ? `Approved & Signed • Locked (v${variation.approved_version || currentVersion})`
                    : '7-day approval link active'}
                </span>
                <Link
                  href={`/approve/${variation.approval_token}`}
                  target="_blank"
                  className="font-bold text-emerald-700 hover:underline shrink-0"
                >
                  Open Portal →
                </Link>
              </div>
            )}

            {/* Claim Deadline Row + Progressive + Add Deadline Trigger */}
            <div className="pt-2 border-t border-[#EFEAE2] space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {noticeInfo.label}
                </span>
                <button
                  type="button"
                  onClick={() => setShowDeadlineEditor((prev) => !prev)}
                  className="font-bold text-brand-600 hover:text-brand-700"
                >
                  {showDeadlineEditor ? 'Cancel' : '+ Add Deadline'}
                </button>
              </div>

              {showDeadlineEditor && (
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-3 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">
                        Notice Date
                      </label>
                      <input
                        type="date"
                        value={editingNoticeDate}
                        onChange={(e) => setEditingNoticeDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-[#EFEAE2] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">
                        Deadline (Days)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingNoticeDays}
                        onChange={(e) => setEditingNoticeDays(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-[#EFEAE2] bg-white text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveNoticeSettings}
                    className="w-full py-2 rounded-full bg-navy-900 text-white text-xs font-bold"
                  >
                    Save Deadline
                  </button>
                </div>
              )}
            </div>

            {/* Minimal Bottom Action Bar */}
            <div className="pt-2 border-t border-[#EFEAE2] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!variation.approval_token}
                className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FAF7F2] hover:bg-[#EFEAE2] disabled:opacity-50 border border-[#EFEAE2] text-xs font-bold text-slate-800 px-3"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Copied!' : 'Copy Link'}
              </button>

              {variation.approval_token ? (
                <a
                  href={`https://wa.me/?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share on WhatsApp
                </a>
              ) : (
                <Link
                  href={pdfHref}
                  className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-900 hover:bg-slate-800 text-white text-xs font-bold px-3"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Claim PDF
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SLIDE-OVER DRAWER: Written Instruction & Human Confirmation Record */}
      {showRecordDrawer && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex justify-end"
          onClick={() => setShowRecordDrawer(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full p-6 overflow-y-auto shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Written Instruction Record</h2>
                <p className="text-xs text-slate-500">Traceable instruction &amp; human sign-off</p>
              </div>
              <button
                type="button"
                onClick={() => setShowRecordDrawer(false)}
                className="w-8 h-8 rounded-full bg-[#FAF7F2] flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {variation.instruction?.text ? (
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-4 space-y-2 text-xs">
                <p>
                  <strong>Instructed By:</strong> {variation.instruction.instructed_by}
                </p>
                <p>
                  <strong>Channel:</strong> <span className="capitalize">{variation.instruction.channel}</span>
                </p>
                <p>
                  <strong>Date &amp; Time:</strong> {formatIndianDateTime(variation.instruction.instructed_at)}
                </p>
                <p className="bg-white p-3 rounded-xl border border-[#EFEAE2] italic">
                  &ldquo;{variation.instruction.text}&rdquo;
                </p>
              </div>
            ) : (
              <form onSubmit={handleRecordInstruction} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instructed By</label>
                  <input
                    type="text"
                    required
                    value={instBy}
                    onChange={(e) => setInstBy(e.target.value)}
                    placeholder="e.g. Client / Eng. Khalid"
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Channel</label>
                  <select
                    value={instChannel}
                    onChange={(e) => setInstChannel(e.target.value as InstructionChannel)}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] text-xs bg-white"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="site">Site Instruction</option>
                    <option value="verbal">Verbal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instruction Text</label>
                  <textarea
                    required
                    rows={3}
                    value={instText}
                    onChange={(e) => setInstText(e.target.value)}
                    placeholder="Exact scope instruction..."
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-brand-500 text-white text-xs font-bold"
                >
                  Save Instruction
                </button>
              </form>
            )}

            {/* Human Confirmation */}
            <div className="pt-4 border-t border-[#EFEAE2] space-y-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-brand-600" />
                <h3 className="text-xs font-extrabold text-slate-900">Human Confirmation</h3>
              </div>
              {variation.reviewed_confirmed_by ? (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  Reviewed and confirmed by {variation.reviewed_confirmed_by}
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Reviewer name"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#EFEAE2] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleHumanConfirm}
                    className="px-4 py-2 rounded-full bg-navy-900 text-white text-xs font-bold"
                  >
                    Confirm
                  </button>
                </div>
              )}
            </div>

            {/* Compact Audit Events inside Drawer */}
            <div className="pt-4 border-t border-[#EFEAE2] space-y-2.5">
              <h3 className="text-xs font-extrabold text-slate-900">Audit Events ({events.length})</h3>
              <div className="space-y-2">
                {events.map((ev) => (
                  <div key={ev.id} className="rounded-xl bg-[#FAF7F2] border border-[#EFEAE2] p-2.5 text-[11px]">
                    <p className="font-bold text-slate-800 capitalize">{ev.event_type.replace(/_/g, ' ')}</p>
                    <p className="text-slate-400">{formatIndianDateTime(ev.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Create Next Version (v2+) */}
      {showReviseModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowReviseModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#EFEAE2] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Create v{currentVersion + 1} (Locks v{currentVersion})
              </h2>
              <button
                type="button"
                onClick={() => setShowReviseModal(false)}
                className="w-8 h-8 rounded-full bg-[#FAF7F2] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReviseVersion} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    value={revQty}
                    onChange={(e) => setRevQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit Rate (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={revRate}
                    onChange={(e) => setRevRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Revision Note</label>
                <input
                  type="text"
                  value={revNote}
                  onChange={(e) => setRevNote(e.target.value)}
                  placeholder="Reason for revision..."
                  className="w-full px-3 py-2 rounded-xl border border-[#EFEAE2]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-brand-500 hover:bg-brand-600 text-white font-bold"
              >
                Save as v{currentVersion + 1}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
