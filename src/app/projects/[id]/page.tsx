'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Phone,
  User,
  Plus,
  FileSpreadsheet,
  MessageSquarePlus,
  FileCheck2,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  FileText,
  Sparkles,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, ScopeItem, ClientRequest, Variation } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);
  const [requests, setRequests] = useState<ClientRequest[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [activeTab, setActiveTab] = useState<'variations' | 'boq' | 'requests'>('variations');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [proj, scopes, reqs, vars] = await Promise.all([
        dataStore.getProject(projectId),
        dataStore.getScopeItems(projectId),
        dataStore.getClientRequests(projectId),
        dataStore.getVariations(projectId),
      ]);
      setProject(proj);
      setScopeItems(scopes);
      setRequests(reqs);
      setVariations(vars);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) loadAll();
  }, [projectId]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#EFEAE2] py-20 text-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bg-white rounded-3xl border border-[#EFEAE2] py-16 px-6 text-center max-w-md mx-auto">
        <h2 className="text-lg font-bold text-slate-900">Project Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested project could not be loaded.</p>
        <Link
          href="/projects"
          className="mt-4 inline-block bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-5 py-2.5 rounded-full"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  const boqTotal = scopeItems.reduce((sum, item) => sum + (Number(item.total_amount) || 0), 0);
  const variationTotal = variations.reduce((sum, v) => sum + (Number(v.total_amount) || 0), 0);
  const approvedVariationTotal = variations
    .filter((v) => v.approval_status === 'Approved')
    .reduce((sum, v) => sum + (Number(v.total_amount) || 0), 0);

  return (
    <div className="w-full space-y-5 sm:space-y-6 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2.5 text-xs text-slate-500 min-w-0">
        <Link
          href="/projects"
          aria-label="Back to projects"
          className="w-8 h-8 rounded-full bg-white border border-[#EFEAE2] flex items-center justify-center text-slate-700 hover:border-brand-300 transition-colors shrink-0 shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
        <Link href="/projects" className="hover:text-slate-900 font-medium shrink-0">
          Projects
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-bold truncate">{project.project_name}</span>
      </div>

      {/* Hero Project Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FFF9F4] to-[#FFF0E3] border border-[#EFEAE2] p-5 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-6">
          {/* Left Project Info */}
          <div className="flex-1 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} size="sm" />
              <span
                title={
                  project.contract_type === 'lump_sum'
                    ? 'Lump sum: missing BOQ items are classified as Needs Clarification, never automatic extra.'
                    : 'Remeasurable: extra work is priced from contract BOQ unit rates.'
                }
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-[#EFEAE2]"
              >
                {project.contract_type === 'lump_sum' ? 'Lump sum' : 'Remeasurable (BOQ rates)'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {project.project_name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {project.client_name}
              </span>
              {project.client_phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {project.client_phone}
                </span>
              )}
              {project.site_address && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{project.site_address}</span>
                </span>
              )}
            </div>

            {/* Contract Type & Drawings / Specs Quick Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
              <button
                type="button"
                onClick={async () => {
                  const nextType = project.contract_type === 'lump_sum' ? 'remeasurable' : 'lump_sum';
                  const updated = await dataStore.updateProject(project.id, { contract_type: nextType });
                  if (updated) setProject(updated);
                }}
                className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FAF7F2] text-slate-700 font-semibold border border-[#EFEAE2] transition-colors shadow-2xs"
                title="Click to switch contract type between Lump sum and Remeasurable (BOQ rates)"
              >
                Switch to: {project.contract_type === 'lump_sum' ? 'Remeasurable (BOQ rates)' : 'Lump sum'}
              </button>
              {project.drawings_reference && (
                <span className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200/80 font-semibold">
                  Drawings: {project.drawings_reference}
                </span>
              )}
              {project.specs_reference && (
                <span className="px-3 py-1.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200/80 font-semibold">
                  Specs: {project.specs_reference}
                </span>
              )}
            </div>
          </div>

          {/* Right Architectural Preview + Primary Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-4 shrink-0">
            <div className="hidden md:block relative w-52 h-28 rounded-2xl overflow-hidden border border-white shadow-sm">
              <Image
                src="/images/hero-renovation.jpg"
                alt={project.project_name}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
              <Link
                href={`/projects/${project.id}/requests/new`}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2.5 rounded-full shadow-xs transition-colors whitespace-nowrap"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Add New Request
              </Link>

              <Link
                href={`/projects/${project.id}/boq`}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-slate-800 border border-[#EFEAE2] font-semibold text-xs px-4 py-2.5 rounded-full transition-colors shadow-2xs whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4 text-slate-600" />
                Upload BOQ
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Three Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-[#FFF3E8] border border-[#FFD8B8] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-brand-600" />
          </span>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block">
              Original Agreed BOQ Value
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight block mt-0.5">
              {formatINR(boqTotal)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {scopeItems.length} original contract line items
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-amber-600" />
          </span>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block">
              Total Extra Work Variations
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight block mt-0.5">
              {formatINR(variationTotal)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {variations.length} logged variations
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </span>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block">
              Client Approved Claim Amount
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-700 tracking-tight block mt-0.5">
              {formatINR(approvedVariationTotal)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Ready for billing &amp; legally protected
            </span>
          </div>
        </div>
      </div>

      {/* Modernized Horizontal-Scrollable Tabs */}
      <div className="flex items-center gap-1 sm:gap-2 border-b border-[#EFEAE2] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('variations')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all shrink-0 ${
            activeTab === 'variations'
              ? 'border-brand-500 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          Variation Claims ({variations.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('boq')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all shrink-0 ${
            activeTab === 'boq'
              ? 'border-brand-500 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          Original BOQ Items ({scopeItems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all shrink-0 ${
            activeTab === 'requests'
              ? 'border-brand-500 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" />
          Client Requests ({requests.length})
        </button>
      </div>

      {/* Tab 1: Variations */}
      {activeTab === 'variations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Each variation converts verbal site requests into verified, priced claims.
            </p>
            <Link
              href={`/projects/${project.id}/variations/new`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              <Plus className="w-4 h-4" />
              Manual Variation
            </Link>
          </div>

          {variations.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFEAE2] p-8 sm:p-10 text-center shadow-2xs">
              <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No variations logged yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Did your client verbally request extra spotlights, tiles, or wall work? Log it now to generate an approval link.
              </p>
              <Link
                href={`/projects/${project.id}/requests/new`}
                className="mt-4 inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-5 py-2.5 rounded-full shadow-xs"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Add Verbal Client Request
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {variations.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-3xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs hover:border-brand-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="hidden sm:block relative w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 border border-[#EFEAE2] shrink-0">
                      <Image
                        src="/images/hero-renovation.jpg"
                        alt={v.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={v.approval_status} size="sm" />
                        <StatusBadge status={v.contractor_classification || ''} size="sm" />
                        <StatusBadge status={v.billing_status} size="sm" />
                      </div>

                      <div>
                        <Link
                          href={`/projects/${project.id}/variations/${v.id}`}
                          className="font-bold text-slate-900 hover:text-brand-600 text-sm sm:text-base transition-colors block"
                        >
                          {v.title}
                        </Link>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{v.description}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                        <span>
                          Additional:{' '}
                          <strong className="text-slate-800">
                            {v.additional_quantity} {v.unit}
                          </strong>
                        </span>
                        <span>
                          Unit Rate:{' '}
                          <strong className="text-slate-800">{formatINR(v.unit_rate)}</strong>
                        </span>
                        <span>
                          Total:{' '}
                          <strong className="text-brand-600 font-extrabold">
                            {formatINR(v.total_amount)}
                          </strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5 max-w-xl">
                        <ReadinessBar
                          label="Pre-Work Approval"
                          score={v.pre_work_readiness_score}
                          type="pre_work"
                          showDetails={false}
                        />
                        <ReadinessBar
                          label="Completion Evidence"
                          score={v.completion_readiness_score}
                          type="completion"
                          showDetails={false}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-[#EFEAE2] shrink-0">
                    <span className="text-lg sm:text-xl font-extrabold text-slate-900">
                      {formatINR(v.total_amount)}
                    </span>

                    <div className="flex items-center gap-2">
                      {v.approval_token && (
                        <Link
                          href={`/approve/${v.approval_token}`}
                          target="_blank"
                          className="px-3.5 py-2 rounded-full bg-[#FFF3E8] text-[#EA580C] hover:bg-[#FFE4CC] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Client Link</span>
                        </Link>
                      )}

                      <Link
                        href={`/projects/${project.id}/variations/${v.id}`}
                        className="bg-navy-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                      >
                        Manage <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Original BOQ */}
      {activeTab === 'boq' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Baseline Agreed Scope of Work</h3>
              <p className="text-xs text-slate-500">
                All client verbal requests are checked against these contract line items.
              </p>
            </div>
            <Link
              href={`/projects/${project.id}/boq`}
              className="bg-[#FFF3E8] text-[#EA580C] hover:bg-[#FFE4CC] border border-[#FFD8B8] text-xs font-bold px-4 py-2 rounded-full transition-colors"
            >
              + Upload / Edit BOQ
            </Link>
          </div>

          {scopeItems.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFEAE2] p-8 sm:p-10 text-center shadow-2xs">
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No BOQ items uploaded</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Upload your quotation PDF. VaryTrail uses Gemini to extract work items, units and rates.
              </p>
              <Link
                href={`/projects/${project.id}/boq`}
                className="mt-4 inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-5 py-2.5 rounded-full shadow-xs"
              >
                Upload BOQ PDF
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#EFEAE2] overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] text-slate-600 font-semibold border-b border-[#EFEAE2]">
                    <tr>
                      <th className="p-3.5">#</th>
                      <th className="p-3.5">Work Item</th>
                      <th className="p-3.5">Location</th>
                      <th className="p-3.5">Quantity</th>
                      <th className="p-3.5">Unit Rate</th>
                      <th className="p-3.5 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE2]">
                    {scopeItems.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="p-3.5 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {item.item_name}
                          {item.specification && (
                            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                              {item.specification}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-slate-600">{item.location || '—'}</td>
                        <td className="p-3.5 font-medium text-slate-800">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="p-3.5 text-slate-700">{formatINR(item.unit_rate)}</td>
                        <td className="p-3.5 text-right font-bold text-slate-900">
                          {formatINR(item.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-[#FAF7F2] font-bold border-t border-[#EFEAE2]">
                    <tr>
                      <td colSpan={5} className="p-3.5 text-right text-slate-700">
                        Total Agreed Baseline:
                      </td>
                      <td className="p-3.5 text-right text-brand-600 text-sm">
                        {formatINR(boqTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Client Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Client Request Log</h3>
              <p className="text-xs text-slate-500">
                Log Hindi, Hinglish or English verbal requests directly from site visits.
              </p>
            </div>
            <Link
              href={`/projects/${project.id}/requests/new`}
              className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2 rounded-full transition-colors inline-flex items-center gap-1.5 shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              Log Verbal Request
            </Link>
          </div>

          {requests.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFEAE2] p-8 sm:p-10 text-center shadow-2xs">
              <MessageSquarePlus className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No client requests recorded</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Record verbal site messages like &quot;Drawing room mein 6 extra spotlight lagwa do&quot; to test AI classification.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-3xl border border-[#EFEAE2] p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Logged on {formatIndianDateTime(r.request_date)}
                    </span>
                    <p className="text-sm font-semibold text-slate-900 bg-[#FAF7F2] p-3 rounded-2xl border border-[#EFEAE2] italic">
                      &ldquo;{r.request_text}&rdquo;
                    </p>
                  </div>

                  <Link
                    href={`/requests/${r.id}`}
                    className="inline-flex items-center gap-1.5 bg-[#FFF3E8] hover:bg-[#FFE4CC] text-[#EA580C] font-bold text-xs px-4 py-2.5 rounded-full border border-[#FFD8B8] self-start sm:self-center transition-colors shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Scope Check
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
