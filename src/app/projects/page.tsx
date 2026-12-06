'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Plus, ArrowRight, MapPin, User, Calendar, FolderKanban, Sparkles } from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';

export default function ProjectsPage() {
  const { quickDemoLogin } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);

  const loadProjects = async () => {
    const list = await dataStore.getProjects();
    setProjects(list);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleLoadDemo = async () => {
    try {
      setDemoLoading(true);
      await dataStore.loadDemoProject();
      quickDemoLogin();
      await loadProjects();
    } catch (e) {
      console.error(e);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-6 h-6 text-brand-600" />
            Contractor Projects
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            All active residential renovation &amp; commercial construction sites
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            disabled={demoLoading}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-brand-500 hover:from-amber-600 hover:to-brand-600 text-white font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl shadow-xs transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
          </button>
          <Link
            href="/projects/new"
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Loading your projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7 text-slate-400" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No projects yet</h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            You don&apos;t have any active construction or renovation projects. Create your first project to upload an original quotation BOQ and log variation claims.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleLoadDemo}
              disabled={demoLoading}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-brand-500 hover:from-amber-600 hover:to-brand-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
            </button>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors"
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
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-brand-500/60 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h2 className="font-bold text-slate-900 text-base leading-snug">{p.project_name}</h2>
                  <StatusBadge status={p.status} size="sm" />
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                  <p className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-800">{p.client_name}</span>
                    {p.client_phone && <span className="text-slate-400">({p.client_phone})</span>}
                  </p>
                  {p.site_address && (
                    <p className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{p.site_address}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Created: {formatIndianDateTime(p.created_at)}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl text-center mb-4">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Scope Items
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {p.scope_items_count ?? 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Variations
                    </span>
                    <span className="text-sm font-bold text-brand-600">
                      {p.variations_count ?? 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Approved:{' '}
                  <strong className="text-emerald-700">
                    {formatINR(p.approved_variations_total ?? 0)}
                  </strong>
                </span>

                <Link
                  href={`/projects/${p.id}`}
                  className="text-xs font-bold text-slate-900 hover:text-brand-600 flex items-center gap-1"
                >
                  Open Project <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
