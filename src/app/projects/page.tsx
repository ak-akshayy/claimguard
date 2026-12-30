'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Building2,
  Plus,
  ArrowRight,
  MapPin,
  User,
  Calendar,
  FolderKanban,
  Sparkles,
  Search,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project } from '@/types/database';
import { formatINR, formatIndianDateTime } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';

type ContractFilter = 'all' | 'lump_sum' | 'remeasurable';

export default function ProjectsPage() {
  const { quickDemoLogin } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [filter, setFilter] = useState<ContractFilter>('all');
  const [query, setQuery] = useState('');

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

  const filtered = projects.filter((p) => {
    if (filter !== 'all' && p.contract_type !== filter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        p.project_name.toLowerCase().includes(q) ||
        p.client_name.toLowerCase().includes(q) ||
        (p.site_address || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#FFF3E8] border border-[#FFD8B8] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-brand-600" />
            </span>
            Your Projects
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage original BOQ agreements, site changes, and client approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLoadDemo}
            disabled={demoLoading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-slate-700 border border-[#EFEAE2] font-semibold text-xs px-4 py-2.5 rounded-full shadow-2xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
          </button>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2.5 rounded-full transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </Link>
        </div>
      </div>

      {/* Interactive Search & Filter Bar */}
      {projects.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#EFEAE2] shadow-2xs self-start">
            {(
              [
                { id: 'all', label: `All (${projects.length})` },
                { id: 'lump_sum', label: 'Lump Sum' },
                { id: 'remeasurable', label: 'Remeasurable BOQ' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  filter === item.id
                    ? 'bg-[#FFF3E8] text-[#EA580C]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search project or client..."
              className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-[#EFEAE2] text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl border border-[#EFEAE2] py-16 text-center">
          <div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Loading your projects...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EFEAE2] p-8 sm:p-12 text-center max-w-md mx-auto shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF3E8] border border-[#FFD8B8] flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7 text-brand-600" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {projects.length === 0 ? 'No projects yet' : 'No matching projects'}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {projects.length === 0
              ? 'Create your first project to upload an original quotation BOQ and log variation claims.'
              : 'Try clearing your search or switching the contract filter.'}
          </p>
          {projects.length === 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLoadDemo}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 bg-[#FAF7F2] hover:bg-[#FFF3E8] text-slate-700 border border-[#EFEAE2] font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
              </button>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2.5 rounded-full shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Project
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl border border-[#EFEAE2] overflow-hidden shadow-2xs hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-28 w-full bg-slate-100 border-b border-[#EFEAE2]">
                  <Image
                    src="/images/hero-renovation.jpg"
                    alt={p.project_name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                  <span className="absolute bottom-2.5 left-3 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-800">
                    {p.contract_type === 'lump_sum' ? 'Lump Sum' : 'Remeasurable BOQ'}
                  </span>
                </div>

                <div className="p-5">
                  <h2 className="font-bold text-slate-900 text-base leading-snug mb-3">
                    {p.project_name}
                  </h2>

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
                      <span>{formatIndianDateTime(p.created_at)}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#FAF7F2] border border-[#EFEAE2] rounded-2xl text-center">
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
              </div>

              <div className="px-5 py-3.5 border-t border-[#EFEAE2] bg-[#FAF7F2]/50 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Approved:{' '}
                  <strong className="text-emerald-700">
                    {formatINR(p.approved_variations_total ?? 0)}
                  </strong>
                </span>

                <Link
                  href={`/projects/${p.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                >
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
