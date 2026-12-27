'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileSpreadsheet,
  Upload,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, ScopeItem, ExtractedBOQItem } from '@/types/database';
import { formatINR } from '@/lib/formatters';
import { DEMO_SCOPE_ITEMS } from '@/lib/demo-data';
import { saveScopeItemsAction } from '@/app/actions/contractor-actions';

export default function BOQUploadPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [existingItems, setExistingItems] = useState<ScopeItem[]>([]);
  const [extractedItems, setExtractedItems] = useState<ExtractedBOQItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!projectId) return;
      const proj = await dataStore.getProject(projectId);
      const scopes = await dataStore.getScopeItems(projectId);
      setProject(proj);
      setExistingItems(scopes);
    }
    load();
  }, [projectId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size === 0) {
      setError('The selected file is empty (0 bytes). Please upload a valid BOQ file.');
      setFile(null);
      return;
    }

    const lower = selected.name.toLowerCase();
    const isAllowed =
      selected.type === 'application/pdf' ||
      selected.type === 'text/csv' ||
      selected.type.startsWith('image/') ||
      selected.type.includes('spreadsheet') ||
      selected.type.includes('ms-excel') ||
      /\.(pdf|csv|xlsx|xls|jpg|jpeg|png|webp)$/i.test(lower);

    if (!isAllowed) {
      setError('Unsupported format. Please upload PDF, CSV/Excel (.csv, .xlsx), or Image (.jpg, .png, .webp).');
      setFile(null);
      return;
    }

    // 10 MB limit check
    if (selected.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit. Please upload a smaller PDF.');
      setFile(null);
      return;
    }

    setFile(selected);
    setError(null);
    setSuccessMsg(null);
  };

  const runExtraction = async () => {
    if (!file) {
      setError('Please select a quotation or BOQ PDF file first.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (projectId) {
        formData.append('projectId', projectId);
      }

      const res = await fetch('/api/gemini/extract-boq', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to extract BOQ items');
      }

      setExtractedItems(data.items);
      setSuccessMsg(`Gemini extracted ${data.items.length} line items from ${file.name}. Review and edit below.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error extracting BOQ';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const loadSampleQuotation = () => {
    setExtractedItems(
      DEMO_SCOPE_ITEMS.map((item) => ({
        item_name: item.item_name,
        location: item.location || '',
        quantity: item.quantity,
        unit: item.unit,
        unit_rate: item.unit_rate,
        total_amount: item.total_amount,
        specification: item.specification || '',
        uncertain_fields: [],
        confidence_score: 0.98,
      }))
    );
    setSuccessMsg('Loaded 4 official demo quotation items (False ceiling, Painting, Electrical points, Floor tiles).');
    setError(null);
  };

  const handleItemChange = (index: number, field: keyof ExtractedBOQItem, value: unknown) => {
    const updated = [...extractedItems];
    const item = { ...updated[index], [field]: value };

    // Auto recalculate total amount when quantity or rate changes
    if (field === 'quantity' || field === 'unit_rate') {
      const q = field === 'quantity' ? Number(value) : Number(item.quantity);
      const r = field === 'unit_rate' ? Number(value) : Number(item.unit_rate);
      item.total_amount = (isNaN(q) ? 0 : q) * (isNaN(r) ? 0 : r);
    }

    // Remove from uncertain_fields once edited
    if (item.uncertain_fields && item.uncertain_fields.includes(String(field))) {
      item.uncertain_fields = item.uncertain_fields.filter((f) => f !== field);
    }

    updated[index] = item;
    setExtractedItems(updated);
  };

  const removeItem = (index: number) => {
    setExtractedItems(extractedItems.filter((_, idx) => idx !== index));
  };

  const addNewRow = () => {
    setExtractedItems([
      ...extractedItems,
      {
        item_name: 'New Work Item',
        location: 'Site',
        quantity: 1,
        unit: 'units',
        unit_rate: 1000,
        total_amount: 1000,
        specification: '',
        uncertain_fields: [],
        confidence_score: 1.0,
      },
    ]);
  };

  const handleSaveToProject = async () => {
    if (extractedItems.length === 0) {
      setError('No items to save. Please upload a file or load sample items.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const itemsToSave = extractedItems.map((item) => ({
        item_name: item.item_name,
        location: item.location || 'Site General',
        quantity: Number(item.quantity) || 0,
        unit: item.unit || 'units',
        unit_rate: Number(item.unit_rate) || 0,
        total_amount: Number(item.total_amount) || 0,
        specification: item.specification || '',
        inclusions: item.inclusions || '',
        exclusions: item.exclusions || '',
        source: 'boq_upload',
      }));

      if (await dataStore.hasLiveAuthUser()) {
        const res = await saveScopeItemsAction(projectId, itemsToSave);
        if (!res.success) {
          throw new Error(res.error || 'Failed to save scope items to project.');
        }
      } else {
        await dataStore.saveScopeItems(projectId, itemsToSave);
      }

      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save scope items to project.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const grandTotal = extractedItems.reduce((acc, it) => acc + (Number(it.total_amount) || 0), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      <Link
        href={`/projects/${projectId}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to project
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-brand-600" />
            Upload Quotation / BOQ PDF
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Gemini extracts line items, locations, quantities, and rates for baseline contract scope.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSampleQuotation}
          className="self-start sm:self-center inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          Load Demo 2BHK Quotation
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center hover:border-brand-500/60 transition-colors">
        <input
          type="file"
          id="boq-file-input"
          accept=".pdf,.csv,.xlsx,.xls,.jpg,.jpeg,.png,.webp,application/pdf,text/csv,image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <label
          htmlFor="boq-file-input"
          className="cursor-pointer flex flex-col items-center justify-center space-y-2"
        >
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900 block">
              {file ? file.name : 'Click to upload Quotation / BOQ (PDF, Excel/CSV, Image)'}
            </span>
            <span className="text-xs text-slate-500">
              Accepts PDF, CSV, Excel, or JPG/PNG/WEBP up to 10MB
            </span>
          </div>
        </label>

        {file && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-3">
            <button
              onClick={runExtraction}
              disabled={uploading}
              className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              {uploading ? 'Gemini AI Extracting Items...' : 'Extract BOQ Items with Gemini'}
            </button>
          </div>
        )}
      </div>

      {/* Extracted Items Review & Edit Table */}
      {extractedItems.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Review & Edit Extracted Scope Items ({extractedItems.length})
              </h2>
              <p className="text-xs text-slate-500">
                AI suggestion — contractor review required. Verify quantities and rates before confirming. Fields marked with ⚠️ were uncertain in the scan.
              </p>
            </div>

            <button
              type="button"
              onClick={addNewRow}
              className="self-start sm:self-center inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>

          {/* AI Suggestion Guardrail Alert */}
          <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-xl text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>AI suggestion, human decision:</strong> Scanned quantities, rates, inclusions, and exclusions are automated suggestions. Audit and confirm before locking as contract baseline.
            </span>
          </div>

          <div className="space-y-3">
            {extractedItems.map((item, index) => {
              const isUncertain = item.uncertain_fields && item.uncertain_fields.length > 0;
              return (
                <div
                  key={index}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isUncertain
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">#{index + 1}</span>
                      {isUncertain && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Verify uncertain fields ({item.uncertain_fields.join(', ')})
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded"
                      title="Remove line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Work Item Name
                      </label>
                      <input
                        type="text"
                        value={item.item_name}
                        onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={item.location}
                        onChange={(e) => handleItemChange(index, 'location', e.target.value)}
                        placeholder="Drawing room"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Quantity
                      </label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        placeholder="sq ft / points"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        Unit Rate (₹)
                      </label>
                      <input
                        type="number"
                        value={item.unit_rate}
                        onChange={(e) => handleItemChange(index, 'unit_rate', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs mt-2 pt-2 border-t border-slate-100">
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={item.specification}
                        onChange={(e) => handleItemChange(index, 'specification', e.target.value)}
                        placeholder="Material specification / brands (e.g. Gypsum false ceiling with cove light)"
                        className="w-full px-2 py-1 rounded-md border border-slate-200 text-slate-600 text-[11px]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs mt-2">
                    <input
                      type="text"
                      value={item.inclusions || ''}
                      onChange={(e) => handleItemChange(index, 'inclusions', e.target.value)}
                      placeholder="Inclusions (e.g. GI framing, jointing tape)"
                      className="w-full px-2 py-1 rounded-md border border-slate-200 text-slate-600 text-[11px]"
                    />
                    <input
                      type="text"
                      value={item.exclusions || ''}
                      onChange={(e) => handleItemChange(index, 'exclusions', e.target.value)}
                      placeholder="Exclusions (e.g. LED drivers, paint)"
                      className="w-full px-2 py-1 rounded-md border border-slate-200 text-slate-600 text-[11px]"
                    />

                    <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2 text-right">
                      <span className="text-slate-400 text-[11px]">Total:</span>
                      <span className="font-extrabold text-sm text-slate-900">
                        {formatINR(item.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-500 block">Total Agreed Contract BOQ:</span>
              <span className="text-xl font-extrabold text-slate-900">{formatINR(grandTotal)}</span>
            </div>

            <button
              type="button"
              onClick={handleSaveToProject}
              disabled={saving}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Scope Items...' : 'Save & Lock Agreed Scope Items'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
