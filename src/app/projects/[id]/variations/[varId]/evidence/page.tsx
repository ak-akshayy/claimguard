'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  ArrowLeft,
  Upload,
  CheckCircle2,
  Trash2,
  Sparkles,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { dataStore } from '@/lib/data-store';
import { Project, Variation, VariationFile, EvidenceStage } from '@/types/database';
import { ReadinessBar } from '@/components/ReadinessBar';

export default function EvidenceUploadPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const variationId = params.varId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [variation, setVariation] = useState<Variation | null>(null);
  const [files, setFiles] = useState<VariationFile[]>([]);
  const [stage, setStage] = useState<EvidenceStage>('after');
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    if (!variationId || !projectId) return;
    const [proj, v, fList] = await Promise.all([
      dataStore.getProject(projectId),
      dataStore.getVariation(variationId),
      dataStore.getVariationFiles(variationId),
    ]);
    setProject(proj);
    setVariation(v);
    setFiles(fList);
  };

  useEffect(() => {
    loadAll();
  }, [projectId, variationId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected || !variation) return;

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(selected.type.toLowerCase())) {
      alert('Only JPG, PNG, and WEBP formats are accepted.');
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      alert('File exceeds maximum 5 MB limit.');
      return;
    }

    if (stage === 'after') {
      const currentAfter = files.filter((f) => f.evidence_stage === 'after').length;
      if (currentAfter >= 5) {
        alert('Maximum 5 completion photographs allowed.');
        return;
      }
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Url = reader.result as string;
        await dataStore.uploadVariationFile(variation.id, {
          url: base64Url,
          type: selected.type,
          stage,
          name: selected.name,
        });
        await loadAll();
        setUploading(false);
      };
      reader.readAsDataURL(selected);
    } catch (err) {
      console.error(err);
      setUploading(false);
    }
  };

  const handleAddSampleAfterPhoto = async () => {
    if (!variation) return;
    setUploading(true);
    try {
      await dataStore.uploadVariationFile(variation.id, {
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80',
        type: 'image/jpeg',
        stage: 'after',
        name: 'Spotlights_Installed_DrawingRoom_Finished.jpg',
      });
      await loadAll();
    } finally {
      setUploading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!variation) return;
    await dataStore.updateVariation(variation.id, {
      status: 'Completed',
    });
    router.push(`/projects/${projectId}/variations/${variation.id}`);
  };

  if (!variation || !project) {
    return (
      <div className="py-20 text-center text-xs text-slate-500">
        Loading evidence uploader...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <Link
        href={`/projects/${projectId}/variations/${variation.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to variation
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Camera className="w-6 h-6 text-brand-600" />
              Upload Work Completion Evidence
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Attach site photos to lock in your Completion Evidence Readiness score.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddSampleAfterPhoto}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-2 rounded-xl transition-colors shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Add Demo Photo
          </button>
        </div>

        {/* Current Completion Readiness Indicator */}
        <ReadinessBar
          label="Completion Evidence Readiness"
          score={variation.completion_readiness_score}
          type="completion"
        />

        {/* Upload Controls */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700">Evidence Stage:</span>
            {(['after', 'during', 'before'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStage(s)}
                className={`px-3 py-1.5 rounded-lg font-bold capitalize transition-all ${
                  stage === s
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s} work
              </button>
            ))}
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-brand-500/60 transition-colors bg-slate-50/50">
            <input
              type="file"
              id="evidence-file-input"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="evidence-file-input"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-900 block">
                {uploading ? 'Uploading Photo...' : `Take or Upload ${stage.toUpperCase()} Work Photo`}
              </span>
              <span className="text-xs text-slate-500">
                Supports camera capture on mobile or JPG, PNG gallery images
              </span>
            </label>
          </div>
        </div>

        {/* Uploaded Gallery */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Uploaded Photos ({files.length})
          </h3>

          {files.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No photos uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group aspect-square"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.file_url} alt={f.file_name} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-900/80 p-2 text-white">
                    <span className="text-[10px] font-bold capitalize block">{f.evidence_stage} Work</span>
                    <span className="text-[9px] text-slate-300 truncate block">{f.file_name}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <Link
            href={`/projects/${projectId}/variations/${variation.id}`}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Done with uploads
          </Link>

          <button
            type="button"
            onClick={handleMarkComplete}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark Work Complete & Return
          </button>
        </div>
      </div>
    </div>
  );
}
