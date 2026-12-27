'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  HardHat,
  Phone,
  Clock,
  Send,
  MessageSquare,
  Lock,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Variation, Project, ScopeItem, ClientDecision } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { dataStore } from '@/lib/data-store';

interface ApprovalPayload {
  variation: Variation;
  project: Project;
  contractor: {
    business_name: string;
    full_name: string;
    phone: string;
  };
  scopeItem?: ScopeItem | null;
}

export default function ClientApprovalPage() {
  const params = useParams();
  const token = params.token as string;

  const [data, setData] = useState<ApprovalPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clientComment, setClientComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedDecision, setSubmittedDecision] = useState<ClientDecision | null>(null);

  useEffect(() => {
    async function fetchApprovalData() {
      if (!token) return;
      try {
        setLoading(true);
        const res = await fetch(`/api/approval/${token}`);
        const result = await res.json();

        if (!res.ok || !result.success) {
          // Only check local demo variations if not found on server (avoid re-calling Supabase RPC)
          if (typeof window !== 'undefined') {
            const allVars = await dataStore.getVariations();
            const matched = allVars.find(
              (v) =>
                v.approval_token === token &&
                v.approval_token_expires_at &&
                new Date(v.approval_token_expires_at) > new Date()
            );
            if (matched) {
              const proj = await dataStore.getProject(matched.project_id);
              const prof = await dataStore.getCurrentProfile();
              if (proj) {
                setData({ variation: matched, project: proj, contractor: prof, scopeItem: null });
                if (matched.client_decision) {
                  setSubmittedDecision(matched.client_decision);
                }
                return;
              }
            }
          }
          throw new Error(result.error || 'Invalid or expired approval link');
        }

        setData(result);
        if (result.variation?.client_decision) {
          setSubmittedDecision(result.variation.client_decision);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to load approval request';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchApprovalData();
  }, [token]);

  const handleDecision = async (decision: ClientDecision) => {
    if (!token) return;

    if (decision === 'Revision Requested' && !clientComment.trim()) {
      alert('Please enter your revision notes or questions in the comment box below.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/approval/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          comment: clientComment.trim(),
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        const localRes = await dataStore.submitClientDecision(
          token,
          decision,
          clientComment.trim()
        );
        if (!localRes.success) {
          throw new Error(localRes.error || result.error || 'Could not record decision');
        }
      }

      setSubmittedDecision(decision);

      if (decision === 'Approved') {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore confetti if blocked
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit decision';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-semibold text-slate-500">
          Loading secure variation approval order...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Link Inactive or Expired</h1>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {error || 'This approval link has expired (links are valid for 7 days) or is invalid.'}
          </p>
          <p className="text-xs text-slate-500 mt-4">
            Please ask your contractor to re-issue an updated variation approval link.
          </p>
        </div>
      </div>
    );
  }

  const { variation, project, contractor, scopeItem } = data;

  return (
    <div className="min-h-screen bg-slate-100/70 py-6 sm:py-12 px-4">
      <div className="max-w-xl mx-auto space-y-4">
        {/* Security & Authenticity Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight block">VaryTrail Portal</span>
              <span className="text-[11px] text-slate-400 block -mt-0.5">
                Secure Client Sign-off Verification
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase bg-white/10 text-slate-300 px-2 py-0.5 rounded flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" />
            7-Day Token Secured
          </span>
        </div>

        {/* Contractor & Project Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider block">
                Contractor / Firm
              </span>
              <h2 className="text-base font-bold text-slate-900 leading-snug">
                {contractor.business_name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>Contact: {contractor.full_name}</span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {contractor.phone}
                </span>
              </p>
            </div>

            <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
              <HardHat className="w-5 h-5 text-brand-600" />
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1">
            <p>
              <span className="text-slate-400 font-medium">Project:</span>{' '}
              <strong className="text-slate-800">{project.project_name}</strong>
            </p>
            <p>
              <span className="text-slate-400 font-medium">Client:</span> {project.client_name}
            </p>
            <p>
              <span className="text-slate-400 font-medium">Site Address:</span> {project.site_address}
            </p>
          </div>
        </div>

        {/* Variation Order Specifications */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Variation Claim Order
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{variation.title}</h3>
            </div>
            <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-full">
              {variation.contractor_classification}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed">
            <span className="font-bold block text-slate-900 mb-1">Scope of Work Description:</span>
            {variation.description}
          </div>

          {/* Pricing Box */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Additional Quantity:</span>
              <span className="font-bold text-slate-900">
                {variation.additional_quantity} {variation.unit}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Unit Rate:</span>
              <span className="font-bold text-slate-900">{formatINR(variation.unit_rate)}</span>
            </div>
            <div className="flex justify-between py-2 items-center">
              <span className="font-bold text-sm text-slate-900">Total Additional Amount:</span>
              <span className="text-xl font-black text-brand-700">
                {formatINR(variation.total_amount)}
              </span>
            </div>
          </div>

          {/* Decision States */}
          {submittedDecision ? (
            <div
              className={`p-5 rounded-2xl border text-center space-y-2 ${
                submittedDecision === 'Approved'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : submittedDecision === 'Rejected'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-orange-50 border-orange-200 text-orange-900'
              }`}
            >
              <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-white shadow-xs">
                {submittedDecision === 'Approved' ? (
                  <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                ) : submittedDecision === 'Rejected' ? (
                  <XCircle className="w-7 h-7 text-rose-600" />
                ) : (
                  <Clock className="w-7 h-7 text-orange-600" />
                )}
              </div>
              <h4 className="text-base font-bold">
                {submittedDecision === 'Approved'
                  ? 'Variation Approved by You'
                  : submittedDecision === 'Rejected'
                  ? 'Variation Declined'
                  : 'Revision Requested'}
              </h4>
              <p className="text-xs opacity-90 max-w-sm mx-auto">
                {submittedDecision === 'Approved'
                  ? 'Your approval has been securely signed and recorded in the contractor audit trail.'
                  : 'Your feedback has been delivered to the contractor for follow-up.'}
              </p>
              {clientComment && (
                <p className="text-xs bg-white/70 p-2.5 rounded-lg border border-black/5 italic mt-2">
                  &ldquo;{clientComment}&rdquo;
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Notes / Comments for Contractor
                </label>
                <textarea
                  rows={2}
                  value={clientComment}
                  onChange={(e) => setClientComment(e.target.value)}
                  placeholder="e.g. Approved as discussed on site. Please ensure warm white light."
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Action Buttons: 3 explicit options */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision('Approved')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 active:scale-98"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Approve Variation Claim ({formatINR(variation.total_amount)})
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision('Revision Requested')}
                    className="w-full bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Clock className="w-4 h-4 text-orange-600" />
                    Request Revision
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision('Rejected')}
                    className="w-full bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Decline / Reject
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Legal Disclaimer Box */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
          <p className="text-[11px] text-slate-500 font-medium">
            <strong>Legal Disclaimer:</strong> This variation approval records scope and commercial alignment between contractor and client for additional works. This does not guarantee payment or legal liability under statutory dispute adjudication.
          </p>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-slate-500 pt-1">
          Protected by VaryTrail India • Every Change. Clearly Tracked.
        </p>
      </div>
    </div>
  );
}
