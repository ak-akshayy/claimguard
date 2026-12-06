import { Variation, VariationFile } from '@/types/database';

/**
 * Calculates Pre-Work Readiness Score (0 to 100%)
 * Specific criteria:
 * - BOQ comparison completed: 20
 * - Scope and quantity clearly defined: 20
 * - Proposed price and amount recorded: 20
 * - Before-work evidence attached: 10
 * - Client approval recorded: 30
 * Total: 100
 */
export function calculatePreWorkReadinessScore(
  variation: Partial<Variation>,
  files: VariationFile[] = []
): number {
  let score = 0;

  // 1. BOQ comparison completed (20 pts)
  if (
    variation.scope_item_id ||
    (variation.ai_classification && variation.ai_classification.trim().length > 0) ||
    (variation.contractor_classification && variation.contractor_classification.trim().length > 0)
  ) {
    score += 20;
  }

  // 2. Scope and quantity clearly defined (20 pts)
  const hasTitleAndDesc =
    Boolean(variation.title && variation.title.trim().length > 3) &&
    Boolean(variation.description && variation.description.trim().length > 5);
  const hasQuantity = Number(variation.additional_quantity) > 0 && Boolean(variation.unit);
  if (hasTitleAndDesc && hasQuantity) {
    score += 20;
  } else if (hasQuantity || hasTitleAndDesc) {
    score += 10;
  }

  // 3. Proposed price and amount recorded (20 pts)
  if (Number(variation.unit_rate) > 0 && Number(variation.total_amount) > 0) {
    score += 20;
  } else if (Number(variation.total_amount) > 0) {
    score += 10;
  }

  // 4. Before-work evidence attached (10 pts)
  const hasBeforeEvidence = files.some(
    (f) =>
      f.evidence_stage === 'before' ||
      f.evidence_stage === 'quotation' ||
      f.evidence_stage === 'boq'
  );
  if (hasBeforeEvidence) {
    score += 10;
  }

  // 5. Client approval recorded (30 pts)
  const isApproved =
    variation.approval_status === 'Approved' ||
    variation.approval_status === 'approved' ||
    variation.client_decision === 'Approved' ||
    variation.client_decision === 'approve';

  if (isApproved) {
    score += 30;
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Calculates Completion Readiness Score (0 to 100%)
 * Specific criteria:
 * - Approved variation version available: 25
 * - Completion photographs uploaded: 25
 * - Completion date recorded: 15
 * - Work completion confirmed by contractor: 15
 * - Final quantity and amount recorded: 20
 * Total: 100
 */
export function calculateCompletionReadinessScore(
  variation: Partial<Variation>,
  files: VariationFile[] = []
): number {
  let score = 0;

  // 1. Approved variation version available (25 pts)
  const hasApprovedVersion =
    (variation.approved_version && variation.approved_version > 0) ||
    variation.approval_status === 'Approved' ||
    variation.approval_status === 'approved' ||
    variation.client_decision === 'Approved' ||
    variation.client_decision === 'approve';

  if (hasApprovedVersion) {
    score += 25;
  }

  // 2. Completion photographs uploaded (25 pts)
  const completionPhotos = files.filter(
    (f) =>
      f.evidence_stage === 'after' ||
      f.evidence_stage === 'during' ||
      f.evidence_stage === 'completion'
  );
  if (completionPhotos.length > 0) {
    score += 25;
  }

  // 3. Completion date recorded (15 pts)
  const hasCompletionDate =
    Boolean(variation.completion_date && variation.completion_date.trim().length > 0) ||
    Boolean(variation.client_decision_at);

  if (hasCompletionDate) {
    score += 15;
  }

  // 4. Work completion confirmed by contractor (15 pts)
  if (
    variation.contractor_confirmed_completion === true ||
    variation.status === 'Completed' ||
    variation.status === 'completed'
  ) {
    score += 15;
  }

  // 5. Final quantity and amount recorded (20 pts)
  const hasFinalQtyAndAmt =
    (Number(variation.final_quantity) > 0 || Number(variation.additional_quantity) > 0) &&
    (Number(variation.final_amount) > 0 || Number(variation.total_amount) > 0);

  if (hasFinalQtyAndAmt) {
    score += 20;
  }

  return Math.min(100, Math.max(0, score));
}
