import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', className = '' }) => {
  const getStyle = (s: string) => {
    switch (s) {
      case 'Approved':
      case 'approved':
      case 'Paid':
      case 'paid':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20';
      case 'Partially Paid':
      case 'partially_paid':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 ring-cyan-500/20';
      case 'Completed':
      case 'completed':
        return 'bg-teal-50 text-teal-700 border-teal-200 ring-teal-500/20';
      case 'Awaiting Approval':
      case 'awaiting_approval':
      case 'Pending':
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20';
      case 'Potential Additional Work':
      case 'potential_additional_work':
        return 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/20';
      case 'Quantity or Specification Change':
      case 'quantity_or_specification_change':
      case 'quantity_or_spec_change':
        return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/20';
      case 'Already Included':
      case 'already_included':
        return 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-500/20';
      case 'Needs Clarification':
      case 'needs_clarification':
        return 'bg-yellow-50 text-yellow-800 border-yellow-300 ring-yellow-500/20';
      case 'Revision Requested':
      case 'revision_requested':
        return 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-500/20';
      case 'Rejected':
      case 'rejected':
      case 'Payment Disputed':
      case 'payment_disputed':
        return 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20';
      case 'Billed':
      case 'billed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/20';
      case 'Unbilled':
      case 'Not Billed':
      case 'not_billed':
        return 'bg-gray-100 text-gray-700 border-gray-200 ring-gray-500/20';
      case 'Draft':
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200 ring-slate-500/10';
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-medium',
  };

  const getTooltip = (s: string) => {
    const key = s.toLowerCase();
    if (key === 'approved') return 'Signed off by Consultant, PM, and Client.';
    if (key === 'pending' || key === 'awaiting approval' || key === 'awaiting_approval')
      return 'Waiting for review in the approval chain.';
    if (key === 'revision requested' || key === 'revision_requested')
      return 'Reviewer asked for scope or rate clarification.';
    if (key === 'rejected') return 'Declined by reviewer; not billable.';
    if (key === 'completed') return 'Site work finished with completion evidence.';
    if (key === 'draft') return 'Recorded locally; needs human confirmation before sending.';
    if (key === 'paid') return 'Payment received and settled.';
    if (key === 'billed') return 'Invoice submitted to client.';
    if (key === 'unbilled' || key === 'not billed' || key === 'not_billed')
      return 'Not yet included in a payment invoice.';
    if (key === 'needs clarification' || key === 'needs_clarification')
      return 'Missing BOQ/drawing/spec detail; clarify before claiming.';
    if (key === 'potential additional work' || key === 'potential_additional_work')
      return 'New scope item outside original contract baseline.';
    if (key.includes('quantity') || key.includes('spec'))
      return 'Change to existing BOQ item quantity or material specification.';
    if (key === 'already included' || key === 'already_included')
      return 'Already covered by original contract scope.';
    return `Status: ${s}`;
  };

  return (
    <span
      title={getTooltip(status)}
      className={`inline-flex items-center gap-1.5 rounded-full border ring-1 ${getStyle(
        status
      )} ${sizeClasses[size]} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
};
