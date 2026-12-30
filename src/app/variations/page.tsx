'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileCheck2, ArrowRight, ExternalLink } from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';

type VariationFilter = 'all' | 'pending' | 'approved' | 'unbilled';

export default function AllVariationsPage() {
  const [variations, setVariations] = useState<Variation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<VariationFilter>('all');

  useEffect(() => {
    async function load() {
      const [vList, pList] = await Promise.all([
        dataStore.getVariations(),
        dataStore.getProjects(),
      ]);
      setVariations(vList);
      setProjects(pList);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = variations.filter((v) => {
    const a = (v.approval_status || '').toLowerCase();
    const b = (v.billing_status || '').toLowerCase();
    if (filter === 'pending') return a === 'pending' || a === 'awaiting_approval';
    if (filter === 'approved') return a === 'approved';
    if (filter === 'unbilled') return b === 'not_billed' || b === 'unbilled' || b === 'not billed';
    return true;
  });

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#FFF3E8] border border-[#FFD8B8] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5 text-brand-600" />
            </span>
            All Variations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track extra work claims, client approvals, readiness scores, and billing across sites.
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xs transition-colors self-start sm:self-auto"
        >
          Browse Projects <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Interactive Filter Pills */}
      {variations.length > 0 && (
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white border border-[#EFEAE2] shadow-2xs">
          {(
            [
              { id: 'all', label: `All (${variations.length})` },
              { id: 'pending', label: 'Pending' },
              { id: 'approved', label: 'Approved' },
              { id: 'unbilled', label: 'Unbilled' },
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
      )}

      <div className="bg-white rounded-3xl border border-[#EFEAE2] shadow-2xs divide-y divide-[#EFEAE2] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500">Loading variations...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 space-y-3">
            <p className="text-sm font-bold text-slate-800">
              {variations.length === 0 ? 'No variations recorded yet' : 'No variations match this filter'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create a project and compare client requests to original BOQ items to log your first variation claim.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2.5 rounded-full"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          filtered.map((item) => {
            const project = projects.find((p) => p.id === item.project_id);
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 hover:bg-[#FAF7F2]/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.approval_status} size="sm" />
                    <StatusBadge status={item.contractor_classification || ''} size="sm" />
                    <StatusBadge status={item.billing_status} size="sm" />
                    {project && (
                      <span className="text-[11px] font-semibold text-slate-600 bg-[#FAF7F2] border border-[#EFEAE2] px-2.5 py-0.5 rounded-full">
                        {project.project_name}
                      </span>
                    )}
                  </div>

                  <div>
                    <Link
                      href={`/projects/${item.project_id}/variations/${item.id}`}
                      className="font-bold text-slate-900 hover:text-brand-600 text-sm sm:text-base"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{item.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-w-lg">
                    <ReadinessBar
                      label="Pre-Work Readiness"
                      score={item.pre_work_readiness_score}
                      type="pre_work"
                      showDetails={false}
                    />
                    <ReadinessBar
                      label="Completion Readiness"
                      score={item.completion_readiness_score}
                      type="completion"
                      showDetails={false}
                    />
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[#EFEAE2]">
                  <span className="text-base sm:text-lg font-extrabold text-slate-900">
                    {formatINR(item.total_amount)}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.approval_token && (
                      <Link
                        href={`/approve/${item.approval_token}`}
                        target="_blank"
                        className="px-3 py-2 rounded-full bg-[#FFF3E8] text-[#EA580C] hover:bg-[#FFE4CC] text-xs font-semibold flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Client Link</span>
                      </Link>
                    )}

                    <Link
                      href={`/projects/${item.project_id}/variations/${item.id}`}
                      className="bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2 rounded-full flex items-center gap-1 shadow-2xs"
                    >
                      Manage <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
