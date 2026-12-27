'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FolderKanban,
  Clock,
  CheckCircle2,
  Receipt,
  Plus,
  Building,
  ArrowRight,
  Sparkles,
  FileBadge,
  MapPin,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation, Profile } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { getNoticeStatus } from '@/lib/notice-utils';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';
import { logoutAction, getSessionProfileAction } from '@/app/actions/auth-actions';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

type DashboardTab = 'projects' | 'attention' | 'variations';

export default function DashboardPage() {
  const router = useRouter();
  const { user, signOut, quickDemoLogin, setSessionUser } = useAuth();
  const { t } = useLanguage();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [activeTab, setActiveTab] = useState<DashboardTab>('projects');
  const [loading, setLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sessionProf, projList, varList] = await Promise.all([
        getSessionProfileAction(),
        dataStore.getProjects(),
        dataStore.getVariations(),
      ]);

      if (sessionProf) {
        setProfile({
          id: sessionProf.id,
          full_name: sessionProf.full_name,
          business_name: sessionProf.business_name,
          phone: sessionProf.phone,
          created_at: sessionProf.created_at || new Date().toISOString(),
        });
        setSessionUser(sessionProf);
      } else if (user) {
        setProfile({
          id: user.id,
          full_name: user.full_name,
          business_name: user.business_name,
          phone: user.phone,
          created_at: new Date().toISOString(),
        });
      }

      setProjects(projList);
      setVariations(varList);
    } catch (e) {
      console.error('Error loading dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLoadDemoProject = async () => {
    try {
      setDemoLoading(true);
      await dataStore.loadDemoProject();
      quickDemoLogin();
      setSuccessBanner('Demo project "Palm Jumeirah Villa Fit-Out, Dubai" loaded (3 variations + 1 near-overdue notice).');
      await loadData();
    } catch (e) {
      console.error('Error loading demo project:', e);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logoutAction();
    await signOut();
    router.push('/login');
    router.refresh();
  };

  // Metrics Calculations
  const pendingApprovals = variations.filter((v) => {
    const s = (v.approval_status || '').toLowerCase();
    const d = (v.client_decision || '').toLowerCase();
    return (
      (s === 'pending' || s === 'awaiting_approval' || s === 'awaiting approval') &&
      d !== 'approved'
    );
  });

  const approvedVariations = variations.filter((v) => {
    const s = (v.approval_status || '').toLowerCase();
    const d = (v.client_decision || '').toLowerCase();
    return s === 'approved' || d === 'approved' || d === 'approve';
  });

  const unbilledApprovedVariations = approvedVariations.filter((v) => {
    const b = (v.billing_status || '').toLowerCase();
    return b === 'unbilled' || b === 'not_billed' || b === 'not billed';
  });

  const unbilledApprovedTotal = unbilledApprovedVariations.reduce(
    (sum, v) => sum + (v.final_amount ?? v.total_amount ?? 0),
    0
  );

  const totalValueAtRisk = variations.reduce((sum, v) => {
    const b = (v.billing_status || '').toLowerCase();
    return b === 'paid' ? sum : sum + (v.final_amount ?? v.total_amount ?? 0);
  }, 0);

  const recentVariations = [...variations]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  const noticesDueSoon = variations.filter((v) => {
    const info = getNoticeStatus(v.notice_date || v.created_at, v.notice_deadline_days, v.approval_status);
    return info.urgency === 'amber' || info.urgency === 'red';
  });

  const completedVariations = variations.filter(
    (v) => (v.status || '').toLowerCase() === 'completed' || Boolean(v.contractor_confirmed_completion)
  );

  const paidVariations = variations.filter((v) => (v.billing_status || '').toLowerCase() === 'paid');
  const paidTotal = paidVariations.reduce((sum, v) => sum + (v.final_amount ?? v.total_amount ?? 0), 0);

  const attentionCount = pendingApprovals.length + unbilledApprovedVariations.length + noticesDueSoon.length;

  return (
    <div className="w-full space-y-6 pb-8">
      {successBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-900 font-semibold text-xs shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Minimalist Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {profile?.business_name || user?.business_name || 'VaryTrail Workspace'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            {t('welcome')}, {profile?.full_name || user?.full_name || 'Contractor'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadDemoProject}
            disabled={demoLoading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            {demoLoading ? 'Reloading...' : t('reload_demo')}
          </button>

          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 text-brand-400" />
            {t('new_project')}
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="lg:hidden text-xs font-medium text-slate-500 hover:text-rose-600 px-2.5 py-2 rounded-xl transition-colors"
          >
            {t('logout')}
          </button>
        </div>
      </div>

      {/* Minimalist 5-Card KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">{t('projects')}</span>
            <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
              <FolderKanban className="w-3.5 h-3.5 text-slate-600" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{projects.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Active sites</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">{t('pending_approvals')}</span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 tracking-tight">{pendingApprovals.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Awaiting sign-off</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">{t('approved_claims')}</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">{approvedVariations.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">{completedVariations.length} completed</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">{t('unbilled_at_risk')}</span>
            <span className="w-7 h-7 rounded-lg bg-brand-50 flex items-center justify-center">
              <Receipt className="w-3.5 h-3.5 text-brand-600" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
            {formatINR(totalValueAtRisk)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {unbilledApprovedTotal > 0 ? `${formatINR(unbilledApprovedTotal)} unbilled • ` : ''}
            {formatINR(paidTotal)} paid
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('attention')}
          title="Variations with contractual notice deadline under 7 days or overdue"
          className={`col-span-2 md:col-span-1 text-left rounded-2xl border p-4 sm:p-5 transition-all ${
            noticesDueSoon.length > 0
              ? 'bg-amber-50/60 border-amber-300/80 hover:bg-amber-50'
              : 'bg-white border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-700">{t('notices_due_soon')}</span>
            <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${noticesDueSoon.length > 0 ? 'bg-amber-100' : 'bg-slate-100'}`}>
              <Clock className={`w-3.5 h-3.5 ${noticesDueSoon.length > 0 ? 'text-amber-700' : 'text-slate-500'}`} />
            </span>
          </div>
          <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${noticesDueSoon.length > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
            {noticesDueSoon.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {noticesDueSoon.length > 0 ? 'Under 7 days / overdue' : 'All notices on track'}
          </p>
        </button>
      </div>

      {/* Segmented Workspace Controls */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'projects'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Projects ({projects.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attention')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'attention'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('needs_action')}
            {attentionCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
                {attentionCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('variations')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'variations'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('recent_variations')} ({variations.length})
          </button>
        </div>

        <div>
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading your workspace...
            </div>
          ) : activeTab === 'projects' ? (
            projects.length === 0 ? (
              <div className="text-center py-10 px-4 max-w-md mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">No projects yet</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Create your first project or load our sample 2BHK Delhi renovation project to try the workflow.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <Link
                    href="/projects/new"
                    className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
                  >
                    <Plus className="w-4 h-4 text-brand-400" />
                    New Project
                  </Link>
                  <button
                    type="button"
                    onClick={handleLoadDemoProject}
                    disabled={demoLoading}
                    className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold px-4 py-2.5 rounded-xl"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Load Demo Project
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {projects.map((p) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="group rounded-2xl border border-slate-200/80 overflow-hidden bg-white hover:border-brand-400 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="relative h-32 w-full bg-slate-100">
                      <Image
                        src="/images/hero-renovation.jpg"
                        alt={p.project_name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/25 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 text-slate-800">
                          {p.contract_type === 'lump_sum' ? 'Lump sum' : 'Remeasurable'}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <StatusBadge status={p.status} size="sm" />
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h3 className="font-bold text-white text-sm sm:text-base truncate">
                          {p.project_name}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-2.5">
                      <p className="text-xs text-slate-600">
                        Client: <strong className="text-slate-900">{p.client_name}</strong>
                      </p>
                      {p.site_address && (
                        <p className="text-[11px] text-slate-500 flex items-start gap-1.5 line-clamp-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                          {p.site_address}
                        </p>
                      )}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">
                          {p.scope_items_count ?? 0} BOQ items • {p.variations_count ?? 0} claims
                        </span>
                        <span className="font-bold text-brand-600 group-hover:text-brand-700 flex items-center gap-1">
                          Open <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )
          ) : activeTab === 'attention' ? (
            attentionCount === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                All caught up — no pending approvals or unbilled approved variations.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingApprovals.map((v) => {
                  const parentProject = projects.find((p) => p.id === v.project_id);
                  return (
                    <div
                      key={v.id}
                      className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">
                            {v.title}
                          </span>
                          <StatusBadge status={v.approval_status} size="sm" />
                        </div>
                        <p className="text-xs text-slate-500">
                          {parentProject?.project_name || 'Project'} • Awaiting client sign-off
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="text-sm font-bold text-slate-900">
                          {formatINR(v.total_amount)}
                        </span>
                        <Link
                          href={`/projects/${v.project_id}/variations/${v.id}`}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1"
                        >
                          Manage <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}

                {unbilledApprovedVariations.map((v) => {
                  const parentProject = projects.find((p) => p.id === v.project_id);
                  return (
                    <div
                      key={v.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">
                            {v.title}
                          </span>
                          <StatusBadge status="Approved" size="sm" />
                          <StatusBadge status={v.billing_status} size="sm" />
                        </div>
                        <p className="text-xs text-slate-500">
                          {parentProject?.project_name || 'Project'} • Ready for invoice
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="text-sm font-bold text-slate-900">
                          {formatINR(v.final_amount ?? v.total_amount)}
                        </span>
                        <Link
                          href={`/projects/${v.project_id}/variations/${v.id}/claim-pdf`}
                          className="bg-navy-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1"
                        >
                          Claim PDF <FileBadge className="w-3.5 h-3.5 text-brand-400" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : recentVariations.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No variations logged yet. Open a project to add a client request or variation.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentVariations.map((v) => {
                const parentProject = projects.find((p) => p.id === v.project_id);
                return (
                  <div
                    key={v.id}
                    className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 text-sm">
                          {v.title}
                        </span>
                        <StatusBadge status={v.approval_status} size="sm" />
                        <StatusBadge status={v.billing_status} size="sm" />
                        {parentProject && (
                          <span className="text-[11px] text-slate-500">
                            • {parentProject.project_name}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md">
                        <ReadinessBar
                          label="Pre-Work Readiness"
                          score={v.pre_work_readiness_score}
                          type="pre_work"
                          showDetails={false}
                        />
                        <ReadinessBar
                          label="Completion Readiness"
                          score={v.completion_readiness_score}
                          type="completion"
                          showDetails={false}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate-900">
                        {formatINR(v.total_amount)}
                      </span>
                      <Link
                        href={`/projects/${v.project_id}/variations/${v.id}`}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1"
                      >
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
