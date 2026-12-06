'use client';

import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const PrototypeBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="status"
      className="bg-navy-950 border-b border-white/10 text-slate-300 text-xs"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 leading-snug">
          <AlertTriangle className="w-3.5 h-3.5 text-brand-400 shrink-0" aria-hidden="true" />
          <span>
            <strong className="text-white font-semibold">Prototype v0.1:</strong> ClaimGuard is a working prototype, not a final product. All projects and amounts shown are demo data.
          </span>
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss prototype notice"
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
