'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MessageSquarePlus,
  ArrowLeft,
  Sparkles,
  ArrowRight,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, ScopeItem } from '@/types/database';
import { DEMO_CLIENT_REQUEST_TEXT } from '@/lib/demo-data';
import { createClientRequestAction } from '@/app/actions/contractor-actions';

export default function NewClientRequestPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);
  const [requestText, setRequestText] = useState('');
  const [requestDate, setRequestDate] = useState('');
  const [requestPhoto, setRequestPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!projectId) return;
      const proj = await dataStore.getProject(projectId);
      const scopes = await dataStore.getScopeItems(projectId);
      setProject(proj);
      setScopeItems(scopes);
    }
    load();
  }, [projectId]);

  const handleUseDemoPrompt = () => {
    setRequestText(DEMO_CLIENT_REQUEST_TEXT);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) {
      setError('Please enter the verbal client request text.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (await dataStore.hasLiveAuthUser()) {
        const res = await createClientRequestAction({
          project_id: projectId,
          request_text: requestText.trim(),
          request_date: requestDate ? new Date(requestDate).toISOString() : new Date().toISOString(),
          status: 'new',
        });

        if (!res.success || !res.request) {
          throw new Error(res.error || 'Failed to record client request.');
        }

        router.push(`/requests/${res.request.id}`);
        router.refresh();
      } else {
        const createdReq = await dataStore.createClientRequest(projectId, requestText.trim());
        router.push(`/requests/${createdReq.id}`);
        router.refresh();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to record client request.';
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16 px-4">
      <Link
        href={`/projects/${projectId}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to project
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 shadow-xs">
            <MessageSquarePlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Log Verbal Client Request
            </h1>
            <p className="text-xs text-slate-500">
              Contractor site notes in Hindi, Hinglish or English to compare against contract BOQ.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                What did the client ask for on site? <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleUseDemoPrompt}
                className="text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                Fill Sample Prompt
              </button>
            </div>

            <textarea
              rows={4}
              required
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder="e.g. Drawing room mein 6 extra spotlight lagwa do aur false ceiling thoda extend kar do."
              className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Supports Hinglish, Hindi and English. AI compares this against your {scopeItems.length} original BOQ items.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Request Date (Optional)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="date"
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Leave blank to record as current date and time.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Site / WhatsApp Screenshot Photo (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file || file.size > 5 * 1024 * 1024) return;
                const reader = new FileReader();
                reader.onload = () => setRequestPhoto(reader.result as string);
                reader.readAsDataURL(file);
              }}
              className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            />
            {requestPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={requestPhoto} alt="Request attachment" className="mt-2 h-24 rounded-lg border border-slate-200 object-cover" />
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 block">How VaryTrail AI protects you:</span>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-500">
              <li>Identifies if the request is <strong>Already Included</strong> in original contract.</li>
              <li>Flags <strong>Potential Additional Work</strong> (extra points, new materials).</li>
              <li>Detects <strong>Quantity or Specification Changes</strong>.</li>
              <li>Flags ambiguous requests that <strong>Need Clarification</strong> before work starts.</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <Sparkles className="w-4 h-4 text-brand-400" />
            {loading ? 'Recording Client Request...' : 'Save & Compare with BOQ Items'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
