'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Building2,
  MapPin,
  Phone,
  User,
  Plus,
  FileSpreadsheet,
  MessageSquarePlus,
  FileCheck2,
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  CheckCircle2,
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
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-lg font-bold text-slate-800">Project Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested project could not be loaded.</p>
        <Link
          href="/projects"
          className="mt-4 inline-block bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-xl"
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
    <div className="space-y-6 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/projects" className="hover:text-slate-900">
          Projects
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-800 font-semibold truncate">{project.project_name}</span>
      </div>

      {/* Project Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {project.project_name}
              </h1>
              <StatusBadge status={project.status} size="sm" />
              <span
                title={
                  project.contract_type === 'lump_sum'
                    ? 'Lump sum: missing BOQ items are classified as Needs Clarification, never automatic extra.'
                    : 'Remeasurable: extra work is priced from contract BOQ unit rates.'
                }
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
              >
                {project.contract_type === 'lump_sum' ? 'Lump sum' : 'Remeasurable (BOQ rates)'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-medium text-slate-800">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {project.client_name}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {project.client_phone}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {project.site_address}
              </span>
            </div>

            {/* Contract Type & Drawings / Specs Quick Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px]">
              <button
                type="button"
                onClick={async () => {
                  const nextType = project.contract_type === 'lump_sum' ? 'remeasurable' : 'lump_sum';
                  const updated = await dataStore.updateProject(project.id, { contract_type: nextType });
                  if (updated) setProject(updated);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 transition-colors"
                title="Click to switch contract type between Lump sum and Remeasurable (BOQ rates)"
              >
                Switch to: {project.contract_type === 'lump_sum' ? 'Remeasurable (BOQ rates)' : 'Lump sum'}
              </button>
              {project.drawings_reference && (
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-medium">
                  Drawings: {project.drawings_reference}
                </span>
              )}
              {project.specs_reference && (
                <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 font-medium">
                  Specs: {project.specs_reference}
                </span>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0">
            <Link
              href={`/projects/${project.id}/requests/new`}
              className="flex items-center gap-1.5 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-xs transition-all"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Add New Request
            </Link>

            <Link
              href={`/projects/${project.id}/boq`}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Upload BOQ
            </Link>
          </div>
        </div>

        {/* Financial Overview Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 mt-5 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">
              Original Agreed BOQ Value
            </span>
            <span className="text-base sm:text-lg font-bold text-slate-900">
              {formatINR(boqTotal)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {scopeItems.length} original contract line items
            </span>
          </div>

          <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100/60">
            <span className="text-[11px] font-semibold text-amber-800 uppercase block">
              Total Extra Work Variations
            </span>
            <span className="text-base sm:text-lg font-bold text-amber-900">
              {formatINR(variationTotal)}
            </span>
            <span className="text-[11px] text-amber-700 block mt-0.5">
              {variations.length} logged variations
            </span>
          </div>

          <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100/60">
            <span className="text-[11px] font-semibold text-emerald-800 uppercase block">
              Client Approved Claim Amount
            </span>
            <span className="text-base sm:text-lg font-bold text-emerald-900">
              {formatINR(approvedVariationTotal)}
            </span>
            <span className="text-[11px] text-emerald-700 block mt-0.5">
              Ready for billing & legally protected
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('variations')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === 'variations'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          Variation Claims ({variations.length})
        </button>

        <button
          onClick={() => setActiveTab('boq')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === 'boq'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          Original BOQ Items ({scopeItems.length})
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === 'requests'
              ? 'border-brand-600 text-brand-600'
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
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Each variation converts verbal site requests into verified, priced claims.
            </p>
            <Link
              href={`/projects/${project.id}/variations/new`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <Plus className="w-4 h-4" />
              Manual Variation
            </Link>
          </div>

          {variations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No variations logged yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Did your client verbally request extra spotlights, tiles, or wall work? Log it now to generate an approval link.
              </p>
              <Link
                href={`/projects/${project.id}/requests/new`}
                className="mt-4 inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Add Verbal Client Request
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {variations.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:border-brand-500/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={v.approval_status} size="sm" />
                      <StatusBadge status={v.contractor_classification || ''} size="sm" />
                      <StatusBadge status={v.billing_status} size="sm" />
                    </div>

                    <div>
                      <Link
                        href={`/projects/${project.id}/variations/${v.id}`}
                        className="font-bold text-slate-900 hover:text-brand-600 text-sm sm:text-base transition-colors"
                      >
                        {v.title}
                      </Link>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{v.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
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
                        <strong className="text-brand-700 font-extrabold text-sm">
                          {formatINR(v.total_amount)}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 max-w-xl">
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

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <span className="text-lg font-black text-slate-900">{formatINR(v.total_amount)}</span>

                    <div className="flex items-center gap-2">
                      {v.approval_token && (
                        <Link
                          href={`/approve/${v.approval_token}`}
                          target="_blank"
                          className="p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Client Link</span>
                        </Link>
                      )}

                      <Link
                        href={`/projects/${project.id}/variations/${v.id}`}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1 transition-colors"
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
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Baseline Agreed Scope of Work</h3>
              <p className="text-xs text-slate-500">
                All client verbal requests are checked against these contract line items.
              </p>
            </div>
            <Link
              href={`/projects/${project.id}/boq`}
              className="bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
            >
              + Upload / Edit BOQ
            </Link>
          </div>

          {scopeItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No BOQ items uploaded</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Upload your quotation PDF. VaryTrail uses Gemini to extract work items, units and rates.
              </p>
              <Link
                href={`/projects/${project.id}/boq`}
                className="mt-4 inline-flex items-center gap-2 bg-slate-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs"
              >
                Upload BOQ PDF
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3.5">#</th>
                      <th className="p-3.5">Work Item</th>
                      <th className="p-3.5">Location</th>
                      <th className="p-3.5">Quantity</th>
                      <th className="p-3.5">Unit Rate</th>
                      <th className="p-3.5 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scopeItems.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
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
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan={5} className="p-3.5 text-right text-slate-700">
                        Total Agreed Baseline:
                      </td>
                      <td className="p-3.5 text-right text-brand-700 text-sm">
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
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Client Request Log</h3>
              <p className="text-xs text-slate-500">
                Log Hindi, Hinglish or English verbal requests directly from site visits.
              </p>
            </div>
            <Link
              href={`/projects/${project.id}/requests/new`}
              className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Log Verbal Request
            </Link>
          </div>

          {requests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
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
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Logged on {formatIndianDateTime(r.request_date)}
                    </span>
                    <p className="text-sm font-semibold text-slate-900 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                      &ldquo;{r.request_text}&rdquo;
                    </p>
                  </div>

                  <Link
                    href={`/requests/${r.id}`}
                    className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold text-xs px-3 py-2 rounded-lg border border-brand-200 self-start sm:self-center transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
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
