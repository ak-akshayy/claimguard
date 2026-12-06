'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Download,
  Printer,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Clock,
  HardHat,
  Camera,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation, ScopeItem, VariationFile, ClientRequest } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { generateEvidenceClaimPDF } from '@/lib/pdf-generator';
import { StatusBadge } from '@/components/StatusBadge';

export default function ClaimPDFPreviewPage() {
  const params = useParams();
  const rawProjectId = (params.id as string) || '';
  const variationId = (params.varId as string) || (params.variationId as string) || '';

  const [project, setProject] = useState<Project | null>(null);
  const [variation, setVariation] = useState<Variation | null>(null);
  const [scopeItem, setScopeItem] = useState<ScopeItem | null>(null);
  const [clientRequest, setClientRequest] = useState<ClientRequest | null>(null);
  const [files, setFiles] = useState<VariationFile[]>([]);
  const [contractor, setContractor] = useState<{
    business_name: string;
    full_name: string;
    phone: string;
    email?: string;
  }>({
    business_name: 'Apex Renovation & Civil Works',
    full_name: 'Rajesh Kumar',
    phone: '+91 98101 23456',
    email: 'rajesh@apexrenovations.in',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!variationId) return;

      const v = await dataStore.getVariation(variationId);
      if (!v) {
        setLoading(false);
        return;
      }

      const pId = rawProjectId || v.project_id;
      const [proj, fList, prof] = await Promise.all([
        dataStore.getProject(pId),
        dataStore.getVariationFiles(variationId),
        dataStore.getCurrentProfile(),
      ]);

      setProject(proj);
      setVariation(v);
      setFiles(fList);
      if (prof) setContractor(prof);

      if (v?.scope_item_id && proj) {
        const scopes = await dataStore.getScopeItems(proj.id);
        const matched = scopes.find((s) => s.id === v.scope_item_id);
        setScopeItem(matched || null);
      }

      if (v?.client_request_id && proj) {
        const reqs = await dataStore.getClientRequests(proj.id);
        const matchedReq = reqs.find((r) => r.id === v.client_request_id);
        setClientRequest(matchedReq || null);
      }

      setLoading(false);
    }
    load();
  }, [rawProjectId, variationId]);

  const isApproved =
    variation?.approval_status === 'Approved' ||
    variation?.approval_status === 'approved' ||
    variation?.client_decision === 'Approved' ||
    variation?.client_decision === 'approve';

  const handleDownloadPDF = () => {
    if (!variation || !project || !isApproved) return;
    const doc = generateEvidenceClaimPDF({
      variation,
      project,
      contractor,
      scopeItem,
      clientRequest,
      files,
    });
    doc.save(`ClaimGuard_Variation_Claim_${variation.id.slice(-6).toUpperCase()}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !variation || !project) {
    return (
      <div className="py-24 text-center text-xs text-slate-500">
        Loading claim dossier preview...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="print:hidden flex items-center justify-between">
        <Link
          href={`/projects/${project.id}/variations/${variation.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to variation
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          {isApproved ? (
            <button
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-brand-400" />
              Download Official Claim PDF
            </button>
          ) : (
            <button
              disabled
              title="Official Evidence-to-Claim PDF can only be generated after client approval"
              className="inline-flex items-center gap-1.5 bg-slate-200 text-slate-400 cursor-not-allowed text-xs font-bold px-4 py-2 rounded-xl"
            >
              <Download className="w-4 h-4" />
              Download PDF (Requires Client Approval)
            </button>
          )}
        </div>
      </div>

      {/* Printable Dossier Sheet */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-md p-6 sm:p-10 space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Dossier Header */}
        <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-brand-600 uppercase">
              ClaimGuard Variation Claim & Evidence Dossier
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              VARIATION CLAIM ORDER
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Legally structured variation claim backed by baseline BOQ comparison and client sign-off.
            </p>
          </div>

          <div className="text-left sm:text-right font-mono text-xs">
            <span className="font-bold text-slate-900 block">
              REF: VO-{variation.id.slice(-8).toUpperCase()}
            </span>
            <span className="text-slate-500 text-[11px] block mt-0.5">
              DATE: {new Date().toLocaleDateString('en-IN')}
            </span>
            <span className="inline-block mt-1">
              <StatusBadge status={variation.approval_status} size="sm" />
            </span>
          </div>
        </div>

        {/* Stakeholder Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
              Executing Contractor:
            </span>
            <h3 className="font-bold text-slate-900 text-sm">{contractor.business_name}</h3>
            <p className="text-slate-600">Authorized: {contractor.full_name}</p>
            <p className="text-slate-600">Phone: {contractor.phone}</p>
            {contractor.email && <p className="text-slate-600">Email: {contractor.email}</p>}
          </div>

          <div className="space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
              Client & Site:
            </span>
            <h3 className="font-bold text-slate-900 text-sm">{project.project_name}</h3>
            <p className="text-slate-600">Client: {project.client_name}</p>
            <p className="text-slate-600">Client Phone: {project.client_phone}</p>
            <p className="text-slate-600">Site: {project.site_address}</p>
          </div>
        </div>

        {/* Variation Scope */}
        <div className="space-y-2 pt-2">
          <h2 className="text-sm font-bold text-slate-900">
            Work Description: {variation.title}
          </h2>
          <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 leading-relaxed">
            {variation.description}
          </p>
        </div>

        {/* Commercial Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-900 text-white font-bold">
              <tr>
                <th className="p-3">Item / Work Scope</th>
                <th className="p-3">Classification</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Unit Rate</th>
                <th className="p-3 text-right">Total (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-3 font-semibold text-slate-900">{variation.title}</td>
                <td className="p-3 text-slate-600">{variation.contractor_classification}</td>
                <td className="p-3 text-slate-800">
                  {variation.additional_quantity} {variation.unit}
                </td>
                <td className="p-3 text-slate-800">{formatINR(variation.unit_rate)}</td>
                <td className="p-3 text-right font-black text-brand-700 text-sm">
                  {formatINR(variation.total_amount)}
                </td>
              </tr>
            </tbody>
            <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
              <tr>
                <td colSpan={4} className="p-3 text-right text-slate-700">
                  Total Variation Claim Amount:
                </td>
                <td className="p-3 text-right font-black text-slate-900 text-base">
                  {formatINR(variation.total_amount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Client Approval Audit Trail */}
        <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 flex items-center gap-1.5 uppercase text-[11px] tracking-wide">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Client Approval Audit Trail
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              Signed Version: v{variation.approved_version || 1}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 pt-1">
            <p>
              Status:{' '}
              <strong className="text-emerald-700">
                {variation.client_decision || variation.approval_status}
              </strong>
            </p>
            <p>
              Decision Date:{' '}
              <strong>{formatIndianDateTime(variation.client_decision_at)}</strong>
            </p>
            <p className="truncate font-mono text-[11px]">
              Token Ref: {variation.approval_token ? `${variation.approval_token.substring(0, 16)}...` : 'None'}
            </p>
            <p>
              Client Instruction:{' '}
              <strong>{variation.client_comment ? `"${variation.client_comment}"` : 'None'}</strong>
            </p>
          </div>
        </div>

        {/* Readiness Certification Scores */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Pre-Work Approval Readiness
            </span>
            <span className="text-xl font-extrabold text-emerald-700">
              {variation.pre_work_readiness_score}%
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Client Authorized
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Completion Evidence Readiness
            </span>
            <span className="text-xl font-extrabold text-teal-700">
              {variation.completion_readiness_score}%
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {files.length} Photographic Proofs
            </span>
          </div>
        </div>

        {/* Evidence Photos Register */}
        {files.length > 0 && (
          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
              Photographic Evidence Register ({files.length} Assets)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {files.map((f, i) => (
                <div key={f.id} className="rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-100 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.file_url} alt={f.file_name} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-900/80 p-1 text-white text-[9px] font-semibold text-center">
                    Photo #{i + 1} ({f.evidence_stage.toUpperCase()})
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Signatures */}
        <div className="pt-8 border-t border-slate-300 grid grid-cols-2 gap-8 text-xs">
          <div>
            <div className="border-b border-slate-400 h-10 mb-2" />
            <span className="font-bold text-slate-900 block">Contractor Authorized Signature</span>
            <span className="text-slate-500 text-[10px]">{contractor.business_name}</span>
          </div>
          <div>
            <div className="border-b border-slate-400 h-10 mb-2" />
            <span className="font-bold text-slate-900 block">Client Signature & Acceptance</span>
            <span className="text-slate-500 text-[10px]">{project.client_name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
