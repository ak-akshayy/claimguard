'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FolderKanban,
  RefreshCw,
  CheckCircle2,
  IndianRupee,
  Plus,
  ArrowRight,
  Sparkles,
  MapPin,
  Bell,
  AlertTriangle,
  Clock,
  Check,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation, Profile } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { getNoticeStatus } from '@/lib/notice-utils';
import { StatusBadge } from '@/components/StatusBadge';
import { logoutAction, getSessionProfileAction } from '@/app/actions/auth-actions';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

type DashboardTab = 'projects' | 'attention' | 'variations';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getProjectStage(projectVars: Variation[]): {
  stepIndex: number; // 0: BOQ, 1: Changes, 2: Approval, 3: Execution, 4: Billing
  percent: number;
} {
  if (projectVars.length === 0) return { stepIndex: 1, percent: 25 };
  const allPaid = projectVars.every((v) => (v.billing_status || '').toLowerCase() === 'paid');
  if (allPaid) return { stepIndex: 5, percent: 100 };

  const anyCompleted = projectVars.some(
    (v) => (v.status || '').toLowerCase() === 'completed' || Boolean(v.contractor_confirmed_completion)
  );
  if (anyCompleted) return { stepIndex: 4, percent: 80 };

  const anyApproved = projectVars.some(
    (v) => (v.approval_status || '').toLowerCase() === 'approved'
  );
  if (anyApproved) return { stepIndex: 3, percent: 65 };

  return { stepIndex: 2, percent: 45 };
}

const STEP_LABELS = ['BOQ', 'Changes', 'Approval', 'Execution', 'Billing'];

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
  const [bellOpen, setBellOpen] = useState(false);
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
      setSuccessBanner(
        'Demo project "Palm Jumeirah Villa Fit-Out, Dubai" loaded (3 variations + 1 near-overdue notice).'
      );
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
    const info = getNoticeStatus(
      v.notice_date || v.created_at,
      v.notice_deadline_days,
      v.approval_status
    );
    return info.urgency === 'amber' || info.urgency === 'red';
  });

  const completedVariations = variations.filter(
    (v) =>
      (v.status || '').toLowerCase() === 'completed' ||
      Boolean(v.contractor_confirmed_completion)
  );

  const attentionCount =
    pendingApprovals.length + unbilledApprovedVariations.length + noticesDueSoon.length;

  const displayName = profile?.full_name || user?.full_name || 'Contractor';
  const unbilledCardAmount = unbilledApprovedTotal > 0 ? unbilledApprovedTotal : totalValueAtRisk;

  return (
    <div className="w-full space-y-5 sm:space-y-6 pb-8">
      {successBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-900 font-semibold text-xs shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Greeting Header matching reference */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            {getGreeting()},
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            {displayName} <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track. Verify. Get Paid.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative">
          {/* Interactive Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setBellOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-white border border-[#EFEAE2] flex items-center justify-center text-slate-700 hover:border-brand-300 transition-colors shadow-2xs"
            >
              <Bell className="w-4 h-4" />
              {attentionCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {attentionCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-[#EFEAE2] shadow-xl p-4 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">Action Alerts</p>
                  <button
                    type="button"
                    onClick={() => setBellOpen(false)}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>
                {attentionCount === 0 ? (
                  <p className="text-xs text-slate-500 py-2">All claims &amp; notices are on track.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {noticesDueSoon.map((v) => (
                      <Link
                        key={`bell-notice-${v.id}`}
                        href={`/projects/${v.project_id}/variations/${v.id}`}
                        onClick={() => setBellOpen(false)}
                        className="block p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 transition-colors"
                      >
                        <p className="text-xs font-bold text-slate-900 truncate">{v.title}</p>
                        <p className="text-[11px] text-amber-700 mt-0.5">Notice deadline due soon</p>
                      </Link>
                    ))}
                    {pendingApprovals.slice(0, 3).map((v) => (
                      <Link
                        key={`bell-pend-${v.id}`}
                        href={`/projects/${v.project_id}/variations/${v.id}`}
                        onClick={() => setBellOpen(false)}
                        className="block p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFEAE2] hover:border-brand-300 transition-colors"
                      >
                        <p className="text-xs font-bold text-slate-900 truncate">{v.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Awaiting client approval</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLoadDemoProject}
            disabled={demoLoading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-slate-700 border border-[#EFEAE2] text-xs font-semibold px-3.5 py-2.5 rounded-full transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            {demoLoading ? 'Reloading...' : t('reload_demo')}
          </button>

          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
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

      {/* Warm Peach Hero Banner matching reference */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFF3E8] via-[#FFE9D6] to-[#FFDEC2] border border-[#FFD8B8] p-5 sm:p-7">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 space-y-2 relative z-10">
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug tracking-tight">
              Know what changed.
              <br />
              Know what it costs.
            </h2>
            <p className="text-base sm:text-xl font-extrabold text-[#EA580C]">
              Get it approved before you build.
            </p>
          </div>

          <div className="md:col-span-5 flex items-center justify-end gap-3 relative">
            <div className="hidden sm:block relative w-44 h-28 rounded-2xl overflow-hidden border border-white/80 shadow-md shrink-0">
              <Image
                src="/images/hero-renovation.jpg"
                alt="Renovation project preview"
                fill
                className="object-cover"
              />
            </div>

            <div className="flex flex-wrap md:flex-col gap-2 w-full md:w-auto">
              {['Compare Scope', 'Track Approval', 'Generate Claim'].map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-xs border border-white rounded-xl px-3 py-1.5 shadow-2xs text-xs font-semibold text-slate-800"
                >
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4-Card KPI Grid (2x2 mobile, 4-column desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 hover:border-brand-200 transition-colors shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E8] flex items-center justify-center">
              <FolderKanban className="w-4 h-4 text-brand-600" />
            </span>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {projects.length}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Active {t('projects')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 hover:border-brand-200 transition-colors shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-indigo-600" />
            </span>
            <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              Awaiting
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {pendingApprovals.length}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-0.5">{t('pending_approvals')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 hover:border-brand-200 transition-colors shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </span>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {approvedVariations.length} approved
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {completedVariations.length}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Completed</p>
        </div>

        <Link
          href="/variations"
          className="bg-white rounded-2xl border border-[#EFEAE2] p-4 sm:p-5 hover:border-brand-300 transition-colors shadow-2xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E8] flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-brand-600" />
            </span>
            <span className="w-7 h-7 rounded-full bg-[#FAF7F2] flex items-center justify-center text-slate-400 group-hover:text-brand-600 transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
            {formatINR(unbilledCardAmount)}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Unbilled Amount</p>
        </Link>
      </div>

      {/* Compact Notice Deadline Bar */}
      <button
        type="button"
        onClick={() => setActiveTab('attention')}
        className={`w-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
          noticesDueSoon.length > 0
            ? 'bg-amber-50/80 border-amber-200 hover:bg-amber-50'
            : 'bg-white border-[#EFEAE2] hover:border-brand-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Clock
            className={`w-4 h-4 shrink-0 ${
              noticesDueSoon.length > 0 ? 'text-amber-600' : 'text-emerald-600'
            }`}
          />
          <span className="text-xs sm:text-sm font-bold text-slate-900">
            {t('notices_due_soon')}
          </span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              noticesDueSoon.length > 0
                ? 'bg-amber-200/70 text-amber-900'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {noticesDueSoon.length > 0 ? `${noticesDueSoon.length} urgent` : 'All on track'}
          </span>
        </div>
        <span className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1 shrink-0">
          Check <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#EFEAE2] shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeTab === 'projects'
                ? 'bg-[#FFF3E8] text-[#EA580C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Your Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('attention')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
              activeTab === 'attention'
                ? 'bg-[#FFF3E8] text-[#EA580C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Needs Attention
            {attentionCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800">
                {attentionCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('variations')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeTab === 'variations'
                ? 'bg-[#FFF3E8] text-[#EA580C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Variations ({variations.length})
          </button>
        </div>

        <Link
          href="/projects"
          className="text-xs font-bold text-slate-600 hover:text-brand-600 inline-flex items-center gap-1"
        >
          View All <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#EFEAE2] p-12 text-center">
          <div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Loading your workspace...</p>
        </div>
      ) : activeTab === 'projects' ? (
        projects.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EFEAE2] p-8 sm:p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3E8] text-brand-600 flex items-center justify-center mx-auto">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div className="max-w-sm mx-auto space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">No projects yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Create your first project to upload an original BOQ, track client change instructions, and send approval links.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                {t('new_project')}
              </Link>
              <button
                type="button"
                onClick={handleLoadDemoProject}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 bg-[#FAF7F2] hover:bg-[#FFF3E8] text-slate-700 border border-[#EFEAE2] text-xs font-semibold px-4 py-2.5 rounded-full transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                Load Demo Project
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {projects.map((p) => {
              const pVars = variations.filter((v) => v.project_id === p.id);
              const pTotal = pVars.reduce(
                (sum, v) => sum + (v.final_amount ?? v.total_amount ?? 0),
                0
              );
              const pPending = pVars.filter(
                (v) => (v.approval_status || '').toLowerCase() === 'pending'
              ).length;
              const { stepIndex, percent } = getProjectStage(pVars);

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl border border-[#EFEAE2] p-4 sm:p-5 hover:border-brand-300 transition-all shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Thumbnail + Title */}
                  <div className="flex items-start sm:items-center gap-4 min-w-0 lg:w-[32%]">
                    <div className="relative w-20 h-16 sm:w-24 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-[#EFEAE2]">
                      <Image
                        src="/images/hero-renovation.jpg"
                        alt={p.project_name}
                        fill
                        className="object-cover"
                      />
                      <span
                        className={`absolute top-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          pPending > 0
                            ? 'bg-amber-100/95 text-amber-800'
                            : 'bg-emerald-100/95 text-emerald-800'
                        }`}
                      >
                        {pPending > 0 ? 'Pending' : 'Active'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {p.project_name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {p.site_address || p.client_name}
                      </p>
                      <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#EFEAE2] text-slate-600">
                        {p.contract_type === 'lump_sum' ? 'Lump Sum' : 'Remeasurable BOQ'}
                      </span>
                    </div>
                  </div>

                  {/* 5-Step Visual Progress Stepper matching reference */}
                  <div className="flex-1 px-1">
                    <div className="hidden sm:flex items-center justify-between relative">
                      <div className="absolute left-4 right-4 top-3 h-0.5 bg-[#EFEAE2]" />
                      {STEP_LABELS.map((label, idx) => {
                        const isDone = idx < stepIndex;
                        const isCurrent = idx === stepIndex;
                        return (
                          <div
                            key={label}
                            className="relative z-10 flex flex-col items-center gap-1.5 min-w-[54px]"
                          >
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                                isDone
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : isCurrent
                                    ? 'bg-brand-500 border-brand-500 text-white'
                                    : 'bg-white border-slate-200 text-slate-400'
                              }`}
                            >
                              {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : idx + 1}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                isDone || isCurrent ? 'text-slate-800' : 'text-slate-400'
                              }`}
                            >
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Mobile compact progress bar */}
                    <div className="sm:hidden space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>Stage: {STEP_LABELS[Math.min(stepIndex, 4)]}</span>
                        <span>{percent}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#FAF7F2] overflow-hidden border border-[#EFEAE2]">
                        <div
                          className="h-full bg-brand-500 rounded-full transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Amount & Action */}
                  <div className="flex items-center justify-between lg:flex-col lg:items-end gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#EFEAE2] shrink-0">
                    <div className="lg:text-right">
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">
                        {formatINR(pTotal)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {pVars.length} changes • {percent}% complete
                      </p>
                    </div>
                    <Link
                      href={`/projects/${p.id}`}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full transition-colors ${
                        pPending > 0
                          ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-2xs'
                          : 'bg-[#FAF7F2] hover:bg-[#FFF3E8] text-slate-800 border border-[#EFEAE2]'
                      }`}
                    >
                      {pPending > 0 ? 'Review' : 'View Details'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === 'attention' ? (
        <div className="bg-white rounded-3xl border border-[#EFEAE2] divide-y divide-[#EFEAE2] overflow-hidden shadow-2xs">
          {attentionCount === 0 ? (
            <div className="p-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-sm font-bold text-slate-900">Everything is up to date</p>
              <p className="text-xs text-slate-500">
                No overdue notices, pending approvals, or unbilled claims right now.
              </p>
            </div>
          ) : (
            <>
              {noticesDueSoon.map((v) => {
                const info = getNoticeStatus(
                  v.notice_date || v.created_at,
                  v.notice_deadline_days,
                  v.approval_status
                );
                return (
                  <Link
                    key={`notice-${v.id}`}
                    href={`/projects/${v.project_id}/variations/${v.id}`}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{v.title}</p>
                        <p className="text-xs text-amber-700 font-medium mt-0.5">{info.label}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-brand-600 inline-flex items-center gap-1 shrink-0">
                      Open <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}

              {pendingApprovals.map((v) => (
                <Link
                  key={`pending-${v.id}`}
                  href={`/projects/${v.project_id}/variations/${v.id}`}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FFF3E8] border border-[#FFD8B8] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-brand-600" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{v.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Awaiting client approval • {formatINR(v.total_amount ?? 0)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-brand-600 inline-flex items-center gap-1 shrink-0">
                    Review <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#EFEAE2] divide-y divide-[#EFEAE2] overflow-hidden shadow-2xs">
          {recentVariations.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No variations recorded yet. Open a project to log a client change request.
            </div>
          ) : (
            recentVariations.map((v) => (
              <Link
                key={v.id}
                href={`/projects/${v.project_id}/variations/${v.id}`}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={v.approval_status} size="sm" />
                    <StatusBadge status={v.billing_status} size="sm" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 truncate">{v.title}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-slate-900">
                    {formatINR(v.final_amount ?? v.total_amount ?? 0)}
                  </p>
                  <span className="text-[11px] font-semibold text-brand-600">Open →</span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Bottom Callout Banner matching reference */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FFF7F0] to-[#FFEDE0] border border-[#FFE0C7] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-2xs shrink-0">
            <Sparkles className="w-4 h-4 text-brand-500" />
          </span>
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Let&apos;s keep your projects on track!
            </p>
            <p className="text-[11px] sm:text-xs text-slate-600">
              Upload your next BOQ or track pending client approvals.
            </p>
          </div>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs transition-colors shrink-0"
        >
          New Project <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
