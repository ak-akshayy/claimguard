'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, ArrowLeft, ArrowRight, User, Phone, MapPin, AlertCircle } from 'lucide-react';
import { createProjectAction } from '@/app/actions/contractor-actions';
import { dataStore } from '@/lib/data-store';

export default function NewProjectPage() {
  const router = useRouter();

  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [contractType, setContractType] = useState<'lump_sum' | 'remeasurable'>('remeasurable');
  const [drawingsRef, setDrawingsRef] = useState('');
  const [specsRef, setSpecsRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !clientName.trim()) {
      setError('Project name and client name are required.');
      return;
    }

    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const payload = {
        project_name: projectName.trim(),
        client_name: clientName.trim(),
        client_phone: clientPhone.trim() || '',
        site_address: siteAddress.trim() || '',
        contract_type: contractType,
        drawings_reference: drawingsRef.trim() || '',
        specs_reference: specsRef.trim() || '',
        status: 'active' as const,
      };

      if (await dataStore.hasLiveAuthUser()) {
        const res = await createProjectAction(payload);
        if (!res.success) {
          setError(res.error || 'Failed to create project.');
          if (res.issues) {
            setFieldErrors(res.issues);
          }
          return;
        }
        if (res.project) {
          router.push(`/projects/${res.project.id}`);
          router.refresh();
        }
      } else {
        const prof = await dataStore.getCurrentProfile();
        const created = await dataStore.createProject({
          ...payload,
          contractor_id: prof.id,
        });
        router.push(`/projects/${created.id}`);
        router.refresh();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create project. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto my-4 sm:my-8 px-4">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to projects
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 shadow-xs">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Create New Project</h1>
            <p className="text-xs text-slate-500">
              Add client details to establish original BOQ and log verbal variations.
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title / Description <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. 3BHK Luxury Interior & Renovation, DLF Phase 5"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {fieldErrors.project_name && (
              <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.project_name[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Mr. Vikram Singhal"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              {fieldErrors.client_name && (
                <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.client_name[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Mobile (for Approvals)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              {fieldErrors.client_phone && (
                <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.client_phone[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Site Address / Location
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                rows={2}
                value={siteAddress}
                onChange={(e) => setSiteAddress(e.target.value)}
                placeholder="Unit 1204, Tower C, The Crest, Golf Course Road, Gurugram"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            {fieldErrors.site_address && (
              <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.site_address[0]}</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              Contract Type <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setContractType('remeasurable')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  contractType === 'remeasurable'
                    ? 'bg-white border-brand-500 ring-2 ring-brand-500/20'
                    : 'bg-white/60 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 block">Remeasurable (BOQ rates)</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Extra work priced from BOQ unit rates.
                </span>
              </button>
              <button
                type="button"
                onClick={() => setContractType('lump_sum')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  contractType === 'lump_sum'
                    ? 'bg-white border-brand-500 ring-2 ring-brand-500/20'
                    : 'bg-white/60 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 block">Lump sum</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Missing BOQ item is &ldquo;Needs clarification&rdquo;, never automatic extra.
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Drawings Reference (Optional)
              </label>
              <input
                type="text"
                value={drawingsRef}
                onChange={(e) => setDrawingsRef(e.target.value)}
                placeholder="e.g. DWG-A-204 Rev 3, DWG-E-102"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Specifications Reference (Optional)
              </label>
              <input
                type="text"
                value={specsRef}
                onChange={(e) => setSpecsRef(e.target.value)}
                placeholder="e.g. SPEC-09210 Gypsum, SPEC-26510 LED"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? 'Creating Project in Supabase...' : 'Create Project & Proceed'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
