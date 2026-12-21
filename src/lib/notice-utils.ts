import { ApprovalChainStep, Variation } from '@/types/database';

export type NoticeUrgency = 'green' | 'amber' | 'red';

export interface NoticeStatusInfo {
  urgency: NoticeUrgency;
  daysRemaining: number;
  deadlineDays: number;
  dueDate: Date;
  label: string;
  badgeClass: string;
  tooltip: string;
}

/**
 * Calculates claim notice deadline status:
 * - green: >= 7 days remaining (or already approved)
 * - amber: 0 to 6 days remaining (under 7 days)
 * - red: < 0 days remaining (overdue)
 */
export function getNoticeStatus(
  noticeDate?: string | null,
  deadlineDays?: number | null,
  approvalStatus?: string | null
): NoticeStatusInfo {
  const days = typeof deadlineDays === 'number' && deadlineDays > 0 ? deadlineDays : 28;
  const start = noticeDate ? new Date(noticeDate) : new Date();
  const dueDate = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);

  const now = new Date();
  const diffMs = dueDate.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const isAlreadyApproved =
    (approvalStatus || '').toLowerCase() === 'approved';

  if (isAlreadyApproved) {
    return {
      urgency: 'green',
      daysRemaining,
      deadlineDays: days,
      dueDate,
      label: 'Notice Cleared',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      tooltip: 'Variation approved within contractual notice window.',
    };
  }

  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      urgency: 'red',
      daysRemaining,
      deadlineDays: days,
      dueDate,
      label: `${overdueDays}d Overdue`,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      tooltip: `Contractual notice deadline (${days} days) passed ${overdueDays} day(s) ago. Submit immediately to protect entitlement.`,
    };
  }

  if (daysRemaining < 7) {
    return {
      urgency: 'amber',
      daysRemaining,
      deadlineDays: days,
      dueDate,
      label: daysRemaining === 0 ? 'Due Today' : `${daysRemaining}d Left`,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      tooltip: `Under 7 days remaining before ${days}-day contractual notice deadline.`,
    };
  }

  return {
    urgency: 'green',
    daysRemaining,
    deadlineDays: days,
    dueDate,
    label: `${daysRemaining}d Left`,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tooltip: `Within ${days}-day contractual notice window (${daysRemaining} days left).`,
  };
}

export function createDefaultApprovalChain(version: number = 1): ApprovalChainStep[] {
  return [
    {
      role: 'consultant',
      label: 'Consultant',
      decision: 'pending',
      decided_by: null,
      timestamp: null,
      comment: null,
      version,
    },
    {
      role: 'project_manager',
      label: 'Project Manager',
      decision: 'pending',
      decided_by: null,
      timestamp: null,
      comment: null,
      version,
    },
    {
      role: 'client',
      label: 'Client',
      decision: 'pending',
      decided_by: null,
      timestamp: null,
      comment: null,
      version,
    },
  ];
}

export function getApprovalChain(variation: Pick<Variation, 'approval_chain' | 'current_version' | 'approval_status' | 'client_decision' | 'client_decision_at' | 'client_comment'>): ApprovalChainStep[] {
  if (variation.approval_chain && variation.approval_chain.length === 3) {
    return variation.approval_chain;
  }

  const chain = createDefaultApprovalChain(variation.current_version || 1);
  const statusLower = (variation.approval_status || '').toLowerCase();
  const decisionLower = (variation.client_decision || '').toLowerCase();

  if (statusLower === 'approved' || decisionLower === 'approved' || decisionLower === 'approve') {
    return chain.map((step) => ({
      ...step,
      decision: 'approve',
      timestamp: variation.client_decision_at || new Date().toISOString(),
      comment: step.role === 'client' ? variation.client_comment || 'Approved' : 'Reviewed & cleared',
    }));
  }

  return chain;
}

export function getWaitingOnLabel(chain: ApprovalChainStep[]): string {
  const rejected = chain.find((s) => s.decision === 'reject');
  if (rejected) return `Rejected by ${rejected.label}`;

  const revision = chain.find((s) => s.decision === 'request_revision');
  if (revision) return `Revision requested by ${revision.label}`;

  const nextPending = chain.find((s) => s.decision === 'pending');
  if (nextPending) return `Waiting on: ${nextPending.label}`;

  return 'Fully Approved (All 3 Steps)';
}
