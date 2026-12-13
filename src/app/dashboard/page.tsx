'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FolderKanban,
  Clock,
  CheckCircle2,
  Receipt,
  Plus,
  Building,
  HardHat,
  Phone,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  FileCheck2,
  DollarSign,
  Share2,
  FileBadge,
  TrendingUp,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation, Profile } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';
import { logoutAction, getSessionProfileAction } from '@/app/actions/auth-actions';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
  const router = useRouter();
  const { user, signOut, quickDemoLogin, setSessionUser } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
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
      const demoProj = await dataStore.loadDemoProject();
      quickDemoLogin();
      setSuccessBanner(
        'Demo Project "2BHK Renovation, Delhi (Sharma Residence)" loaded successfully with 4 baseline BOQ items and variation claims!'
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

  // Metrics Calculations
  const totalProjects = projects.length;

  const pendingApprovals = variations.filter((v) => {
    const s = (v.approval_status || '').toLowerCase();
    const d = (v.client_decision || '').toLowerCase();
    return (s === 'pending' || s === 'awaiting_approval' || s === 'awaiting approval') && d !== 'approved';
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

  // Total Value at Risk: Total value of all unapproved variations + approved unbilled variations
  const totalValueAtRisk = variations.reduce((sum, v) => {
    const b = (v.billing_status || '').toLowerCase();
    const isPaid = b === 'paid';
    return isPaid ? sum : sum + (v.final_amount ?? v.total_amount ?? 0);
  }, 0);

  const recentVariations = [...variations]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto pb-16 px-4">
      {/* Success Notification Banner */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-start justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="font-semibold">{successBanner}</p>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Dashboard Header with Contractor Info, Demo Loader & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20 shrink-0">
              <HardHat className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {profile?.full_name || user?.full_name || 'Contractor'}
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Contractor Portal
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500 mt-1">
                {(profile?.business_name || user?.business_name) && (
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {profile?.business_name || user?.business_name}
                  </span>
                )}
                {(profile?.phone || user?.phone) && (
                  <span className="flex items-center gap-1.5 font-medium text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {profile?.phone || user?.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleLoadDemoProject}
              disabled={demoLoading}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-medium px-3 py-2.5 rounded-xl transition-colors"
              title="Reloads sample project '2BHK Renovation, Delhi (Sharma Residence)'"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              {demoLoading ? 'Reloading...' : 'Reload demo data'}
            </button>

            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Project
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs sm:text-sm font-medium text-slate-600 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 border border-slate-200 px-3 py-2.5 rounded-xl transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Requirement 2: Status Cards (Real Project Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. Total Projects */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Projects
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {totalProjects}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">Active sites registered</p>
          </div>
        </div>

        {/* 2. Pending Approvals */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Pending Approvals
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-amber-700 tracking-tight">
              {pendingApprovals.length}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">Awaiting client sign-off</p>
          </div>
        </div>

        {/* 3. Approved Variations */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Approved Variations
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 tracking-tight">
              {approvedVariations.length}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">Client accepted claims</p>
          </div>
        </div>

        {/* 4. Unbilled Approved Variations */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Unbilled Approved
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-purple-700 tracking-tight truncate block">
              {formatINR(unbilledApprovedTotal)}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {unbilledApprovedVariations.length} claim(s) ready to invoice
            </p>
          </div>
        </div>

        {/* 5. Total Value at Risk */}
        <div className="bg-gradient-to-br from-rose-50 to-amber-50 rounded-2xl border border-rose-200/90 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider">
              Total Value at Risk
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-rose-900 tracking-tight truncate block">
              {formatINR(totalValueAtRisk)}
            </span>
            <p className="text-[11px] text-rose-700/80 mt-0.5 font-medium">
              Unapproved / unpaid extra work
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Pending Approvals & Unbilled Approved Variations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Pending Client Approvals ({pendingApprovals.length})
              </h2>
            </div>
            <Link
              href="/variations"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View All
            </Link>
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No pending client approvals. All variation claims are aligned or approved!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingApprovals.map((v) => {
                const parentProject = projects.find((p) => p.id === v.project_id);
                return (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-50/80 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                          {v.title}
                        </span>
                        <StatusBadge status={v.approval_status} size="sm" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {parentProject?.project_name || 'Project Site'} • Client: {parentProject?.client_name || 'Client'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm font-black text-slate-900">
                        {formatINR(v.total_amount)}
                      </span>
                      <Link
                        href={`/projects/${v.project_id}/variations/${v.id}`}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Sign-off <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Unbilled Approved Variations Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-purple-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Unbilled Approved Variations ({unbilledApprovedVariations.length})
              </h2>
            </div>
            <Link
              href="/variations"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View Register
            </Link>
          </div>

          {unbilledApprovedVariations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No unbilled approved variations. All accepted claims have been billed!
            </div>
          ) : (
            <div className="space-y-3">
              {unbilledApprovedVariations.map((v) => {
                const parentProject = projects.find((p) => p.id === v.project_id);
                return (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-xl border border-purple-200/80 bg-purple-50/40 hover:bg-purple-50/80 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                          {v.title}
                        </span>
                        <StatusBadge status="Approved" size="sm" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {parentProject?.project_name} • Ready for Invoice Submission
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm font-black text-purple-900">
                        {formatINR(v.final_amount ?? v.total_amount)}
                      </span>
                      <Link
                        href={`/projects/${v.project_id}/variations/${v.id}/claim-pdf`}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Claim PDF <FileBadge className="w-3 h-3 text-brand-400" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Variations Register */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-brand-600" />
              Recent Variations & Readiness Scores
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live claims tracked with contractual and photographic evidence audit readiness.
            </p>
          </div>
          <Link
            href="/variations"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 shrink-0"
          >
            All Variations <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentVariations.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No variations recorded yet. Click &ldquo;Load Demo Project&rdquo; to populate sample data!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentVariations.map((v) => {
              const parentProject = projects.find((p) => p.id === v.project_id);
              return (
                <div
                  key={v.id}
                  className="py-3.5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors px-2 rounded-xl"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">
                        {v.title}
                      </span>
                      <StatusBadge status={v.approval_status} size="sm" />
                      <StatusBadge status={v.billing_status} size="sm" />
                      {parentProject && (
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {parentProject.project_name}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md pt-0.5">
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
                    <span className="text-sm sm:text-base font-black text-slate-900">
                      {formatINR(v.total_amount)}
                    </span>
                    <Link
                      href={`/projects/${v.project_id}/variations/${v.id}`}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1"
                    >
                      Manage <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Projects Section */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">Your Projects ({projects.length})</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Residential renovation, civil construction, and interior sites.
            </p>
          </div>
          <Link
            href="/projects/new"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            Create Project <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12 px-4 max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
              <Building className="w-7 h-7 text-slate-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">No projects yet</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Load the sample project for an instant hackathon walkthrough or create a new project.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleLoadDemoProject}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-brand-500 hover:from-amber-600 hover:to-brand-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <Sparkles className="w-4 h-4" />
                {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
              </button>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Project
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">
                      {p.project_name}
                    </h3>
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                  <p className="text-xs text-slate-600">
                    Client: <strong className="text-slate-800">{p.client_name}</strong>
                  </p>
                  {p.site_address && (
                    <p className="text-[11px] text-slate-500 flex items-start gap-1 line-clamp-1">
                      <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
                      {p.site_address}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {p.scope_items_count ?? 4} BOQ items
                  </span>
                  <Link
                    href={`/projects/${p.id}`}
                    className="text-xs font-bold text-slate-900 hover:text-brand-600 flex items-center gap-1"
                  >
                    Open <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ClaimGuard Security Info Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-5 sm:p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">Contractor Commercial Claim Shield</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              VaryTrail turns informal on-site verbal orders into legally structured, client-signed, audit-ready claims.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLoadDemoProject}
          disabled={demoLoading}
          className="text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2.5 rounded-xl text-center shrink-0 transition-colors shadow-xs"
        >
          {demoLoading ? 'Loading Demo...' : 'Try Demo Walkthrough'}
        </button>
      </div>
    </div>
  );
}
