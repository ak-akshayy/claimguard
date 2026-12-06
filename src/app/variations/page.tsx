'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileCheck2, ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { StatusBadge } from '@/components/StatusBadge';
import { ReadinessBar } from '@/components/ReadinessBar';

export default function AllVariationsPage() {
  const [variations, setVariations] = useState<Variation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-brand-600" />
            All Variation Claims
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Complete register of extra work claims across all sites
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {variations.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 space-y-3">
            <p className="text-sm font-bold text-slate-800">No variations recorded yet</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create a project and compare client verbal requests to original BOQ items to log your first variation claim.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          variations.map((item) => {
            const project = projects.find((p) => p.id === item.project_id);
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.approval_status} size="sm" />
                    <StatusBadge status={item.contractor_classification || ''} size="sm" />
                    <StatusBadge status={item.billing_status} size="sm" />
                    {project && (
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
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

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <span className="text-base sm:text-lg font-black text-slate-900">
                    {formatINR(item.total_amount)}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.approval_token && (
                      <Link
                        href={`/approve/${item.approval_token}`}
                        target="_blank"
                        className="p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Client Link</span>
                      </Link>
                    )}

                    <Link
                      href={`/projects/${item.project_id}/variations/${item.id}`}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1"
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
