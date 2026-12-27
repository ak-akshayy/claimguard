'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Globe, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function SettingsPage() {
  const { lang, dir, setLang, t } = useLanguage();

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('dashboard')}
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('settings')}</h1>
            <p className="text-xs text-slate-500">
              VaryTrail workspace preferences &amp; language settings
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-sm font-bold text-slate-900 block">
                {t('language')} (EN / Hinglish / AR)
              </span>
              <span className="text-xs text-slate-500">
                Current direction: <strong className="uppercase">{dir}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  lang === 'en'
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                English (LTR)
              </button>
              <button
                type="button"
                onClick={() => setLang('hinglish')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  lang === 'hinglish'
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                Hinglish (LTR)
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  lang === 'ar'
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                العربية (RTL)
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            RTL layout and main navigation/dashboard labels are translated as a placeholder for Arabic contractor teams.
          </span>
        </div>
      </div>
    </div>
  );
}
