import React from 'react';

interface ReadinessBarProps {
  label: string;
  score: number;
  type: 'pre_work' | 'completion';
  showDetails?: boolean;
}

export const ReadinessBar: React.FC<ReadinessBarProps> = ({
  label,
  score,
  type,
  showDetails = true,
}) => {
  const getScoreColor = (val: number) => {
    if (val >= 90) return 'bg-emerald-500';
    if (val >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getScoreTextColor = (val: number) => {
    if (val >= 90) return 'text-emerald-700';
    if (val >= 60) return 'text-amber-700';
    return 'text-rose-700';
  };

  const getStatusText = (val: number, t: 'pre_work' | 'completion') => {
    if (t === 'pre_work') {
      if (val >= 100) return 'Client Approved • Safe to begin work';
      if (val >= 60) return 'Client approval is pending. This variation is not yet approved.';
      return 'Client approval is pending. This variation is not yet approved.';
    } else {
      if (val >= 90) return '100% Evidence Ready • Approved for final claim submission';
      if (val >= 50) return 'Partial Evidence • Upload after-work completion photos';
      return 'No Completion Proof • High risk of deduction';
    }
  };

  return (
    <div className="w-full bg-white rounded-xl p-3 border border-slate-200/80 shadow-sm">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
          {label}
        </span>
        <span className={`text-sm font-bold ${getScoreTextColor(score)}`}>
          {score}%
        </span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${getScoreColor(score)}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>

      {showDetails && (
        <p className="text-[11px] font-medium text-slate-500 mt-1.5 flex items-center gap-1">
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full ${getScoreColor(score)}`}
          />
          {getStatusText(score, type)}
        </p>
      )}
    </div>
  );
};
