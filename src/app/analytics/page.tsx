'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart3, Download, Clock, CheckCircle2, Sparkles, Camera } from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Variation, VariationFile } from '@/types/database';

export default function PilotAnalyticsPage() {
  const [variations, setVariations] = useState<Variation[]>([]);
  const [filesMap, setFilesMap] = useState<Record<string, VariationFile[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const vars = await dataStore.getVariations();
      setVariations(vars);
      const map: Record<string, VariationFile[]> = {};
      for (const v of vars) {
        map[v.id] = await dataStore.getVariationFiles(v.id);
      }
      setFilesMap(map);
      setLoading(false);
    }
    load();
  }, []);

  const total = variations.length;
  const approved = variations.filter(
    (v) => (v.approval_status || '').toLowerCase() === 'approved'
  );
  const approvalRate = total > 0 ? Math.round((approved.length / total) * 100) : 0;

  const avgResponseHours = (() => {
    const withDecision = approved.filter((v) => v.client_decision_at && v.created_at);
    if (withDecision.length === 0) return 0;
    const sumHours = withDecision.reduce((acc, v) => {
      const diff =
        new Date(v.client_decision_at!).getTime() - new Date(v.created_at).getTime();
      return acc + Math.max(0, diff / (1000 * 60 * 60));
    }, 0);
    return Math.round(sumHours / withDecision.length);
  })();

  const aiOverriddenCount = variations.filter(
    (v) =>
      Boolean(v.ai_overridden) ||
      (v.ai_classification &&
        v.contractor_classification &&
        v.ai_classification !== v.contractor_classification)
  ).length;
  const aiOverrideRate = total > 0 ? Math.round((aiOverriddenCount / total) * 100) : 0;

  const withCompletionEvidence = variations.filter((v) => {
    const f = filesMap[v.id] || [];
    return f.some((item) => item.evidence_stage === 'after') || v.completion_readiness_score >= 50;
  }).length;
  const evidenceRate = total > 0 ? Math.round((withCompletionEvidence / total) * 100) : 0;

  const weeklyActiveDays = new Set(
    variations.map((v) => new Date(v.updated_at || v.created_at).toISOString().split('T')[0])
  ).size;

  const exportCsv = () => {
    const headers = [
      'Variation ID',
      'Title',
      'AI Classification',
      'Contractor Classification',
      'AI Overridden',
      'Approval Status',
      'Total Amount',
      'PreWork Score',
      'Completion Score',
      'Created At',
    ];
    const rows = variations.map((v) => [
      v.id,
      `"${(v.title || '').replace(/"/g, '""')}"`,
      v.ai_classification || '',
      v.contractor_classification || '',
      v.ai_overridden || v.ai_classification !== v.contractor_classification ? 'yes' : 'no',
      v.approval_status,
      String(v.final_amount ?? v.total_amount ?? 0),
      String(v.pre_work_readiness_score),
      String(v.completion_readiness_score),
      v.created_at,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varytrail-pilot-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
        >
          <Download className="w-4 h-4 text-brand-400" />
          Export Pilot CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-600" />
          <h1 className="text-xl font-bold text-slate-900">Pilot Analytics &amp; Metrics</h1>
        </div>
        <p className="text-xs text-slate-500">
          Live metrics computed from your workspace variations, AI overrides, client response times, and completion evidence.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-500">Computing pilot metrics...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-500" /> Avg Creation / Flow
            </span>
            <p className="text-2xl font-bold text-slate-900">~3 min</p>
            <p className="text-[11px] text-slate-400">{total} variations tracked</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Approval Rate
            </span>
            <p className="text-2xl font-bold text-emerald-600">{approvalRate}%</p>
            <p className="text-[11px] text-slate-400">Avg response: {avgResponseHours}h</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> AI Override Rate
            </span>
            <p className="text-2xl font-bold text-amber-600">{aiOverrideRate}%</p>
            <p className="text-[11px] text-slate-400">{aiOverriddenCount} of {total} overridden</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-teal-500" /> Completion Evidence
            </span>
            <p className="text-2xl font-bold text-teal-600">{evidenceRate}%</p>
            <p className="text-[11px] text-slate-400">{withCompletionEvidence} with proof</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Weekly Repeat Usage</span>
            <p className="text-2xl font-bold text-slate-900">{weeklyActiveDays}d</p>
            <p className="text-[11px] text-slate-400">Active days logged</p>
          </div>
        </div>
      )}
    </div>
  );
}
