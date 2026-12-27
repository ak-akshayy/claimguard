import { Project, ScopeItem, Variation, ClientDecision } from '@/types/database';
import { DEMO_CONTRACTOR } from './demo-data';

export interface DemoTokenPayload {
  variation: Variation;
  project: Project;
  contractor: typeof DEMO_CONTRACTOR;
  scopeItem?: ScopeItem | null;
}

const g = globalThis as unknown as {
  __vtDemoTokens?: Map<string, DemoTokenPayload>;
};

function getMap(): Map<string, DemoTokenPayload> {
  if (!g.__vtDemoTokens) {
    g.__vtDemoTokens = new Map<string, DemoTokenPayload>();
  }
  return g.__vtDemoTokens;
}

export const demoTokenStore = {
  set(token: string, payload: DemoTokenPayload) {
    getMap().set(token, payload);
  },
  get(token: string): DemoTokenPayload | null {
    const item = getMap().get(token);
    if (!item) return null;
    if (
      item.variation.approval_token_expires_at &&
      new Date(item.variation.approval_token_expires_at) <= new Date()
    ) {
      return null;
    }
    return item;
  },
  decide(token: string, decision: ClientDecision, comment: string = ''): DemoTokenPayload | null {
    const item = this.get(token);
    if (!item) return null;
    const now = new Date().toISOString();
    const isApproved = decision === 'Approved' || decision === 'approve';
    const isRejected = decision === 'Rejected' || decision === 'reject';

    const newStatus: Variation['status'] = isApproved
      ? 'Approved'
      : isRejected
        ? 'Rejected'
        : 'Revision Requested';
    const newApprovalStatus: Variation['approval_status'] = isApproved
      ? 'Approved'
      : isRejected
        ? 'Rejected'
        : 'Revision Requested';

    const existingChain =
      Array.isArray(item.variation.approval_chain) && item.variation.approval_chain.length === 3
        ? item.variation.approval_chain
        : [
            { role: 'consultant' as const, label: 'Consultant', decision: 'approve' as const, timestamp: now, version: item.variation.current_version || 1 },
            { role: 'project_manager' as const, label: 'Project Manager', decision: 'approve' as const, timestamp: now, version: item.variation.current_version || 1 },
            { role: 'client' as const, label: 'Client', decision: 'pending' as const, timestamp: null, version: item.variation.current_version || 1 },
          ];

    const updatedChain = existingChain.map((step) =>
      step.role === 'client'
        ? {
            ...step,
            decision: isApproved ? ('approve' as const) : isRejected ? ('reject' as const) : ('request_revision' as const),
            decided_by: 'Client (Approval Portal)',
            timestamp: now,
            comment: comment || null,
            version: item.variation.current_version || 1,
          }
        : step
    );

    item.variation = {
      ...item.variation,
      client_decision: decision,
      client_decision_at: now,
      client_comment: comment,
      approval_status: newApprovalStatus,
      status: newStatus,
      approved_version: isApproved ? item.variation.current_version || 1 : item.variation.approved_version,
      pre_work_readiness_score: isApproved ? 100 : item.variation.pre_work_readiness_score,
      approval_chain: updatedChain,
    };
    getMap().set(token, item);
    return item;
  },
};
