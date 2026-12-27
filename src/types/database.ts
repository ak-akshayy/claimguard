import { Database } from './database.types';

export type { Database };

export type VariationClassification =
  | 'Already Included'
  | 'Potential Additional Work'
  | 'Quantity or Specification Change'
  | 'Needs Clarification'
  | 'already_included'
  | 'potential_additional_work'
  | 'quantity_or_spec_change'
  | 'needs_clarification';

export type VariationStatus =
  | 'Draft'
  | 'Awaiting Approval'
  | 'Approved'
  | 'Rejected'
  | 'Revision Requested'
  | 'Completed'
  | 'draft'
  | 'awaiting_approval'
  | 'approved'
  | 'rejected'
  | 'revision_requested'
  | 'completed';

export type ApprovalStatus =
  | 'Pending'
  | 'Awaiting Approval'
  | 'Approved'
  | 'Rejected'
  | 'Revision Requested'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'revision_requested';

export type ClientDecision =
  | 'Approved'
  | 'Rejected'
  | 'Revision Requested'
  | 'approve'
  | 'reject'
  | 'request_revision';

export type BillingStatus =
  | 'Unbilled'
  | 'Not Billed'
  | 'Billed'
  | 'Partially Paid'
  | 'Paid'
  | 'Payment Disputed'
  | 'not_billed'
  | 'billed'
  | 'partially_paid'
  | 'paid'
  | 'payment_disputed';

export type EvidenceStage =
  | 'before'
  | 'during'
  | 'after'
  | 'quotation'
  | 'boq'
  | 'instruction';

export type ContractType = 'lump_sum' | 'remeasurable';

export type InstructionChannel = 'verbal' | 'whatsapp' | 'email' | 'site';

export interface InstructionRecord {
  instructed_by: string;
  instructed_at: string;
  channel: InstructionChannel;
  text: string;
  photo_url?: string | null;
  photo_name?: string | null;
}

export type ApprovalStepRole = 'consultant' | 'project_manager' | 'client';
export type ApprovalStepDecision = 'pending' | 'approve' | 'reject' | 'request_revision';

export interface ApprovalChainStep {
  role: ApprovalStepRole;
  label: string;
  decision: ApprovalStepDecision;
  decided_by?: string | null;
  timestamp?: string | null;
  comment?: string | null;
  version: number;
}

export interface Profile {
  id: string;
  full_name: string;
  business_name?: string | null;
  phone?: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  contractor_id: string;
  project_name: string;
  client_name: string;
  client_phone?: string | null;
  site_address?: string | null;
  contract_type?: ContractType;
  drawings_reference?: string | null;
  specs_reference?: string | null;
  status: 'active' | 'completed' | 'archived' | 'Active' | 'Completed' | 'Archived';
  created_at: string;
  updated_at?: string;
  // Computed / aggregated counts for dashboard
  scope_items_count?: number;
  variations_count?: number;
  approved_variations_total?: number;
  pending_variations_total?: number;
}

export interface ScopeItem {
  id: string;
  project_id: string;
  item_name: string;
  location?: string | null;
  quantity: number;
  unit: string;
  unit_rate: number;
  total_amount: number;
  specification?: string | null;
  inclusions?: string | null;
  exclusions?: string | null;
  source: string;
  created_at: string;
  updated_at?: string;
}

export interface ClientRequest {
  id: string;
  project_id: string;
  request_text: string;
  request_date: string;
  photo_url?: string | null;
  status: 'new' | 'analyzed' | 'converted' | 'ignored' | 'Pending' | 'Converted' | 'Ignored';
  created_at: string;
}

export interface VariationVersionSnapshot {
  version: number;
  title: string;
  description?: string | null;
  additional_quantity?: number | null;
  unit?: string | null;
  unit_rate?: number | null;
  total_amount?: number | null;
  contractor_classification?: VariationClassification | null;
  approval_status: ApprovalStatus;
  approved_at?: string | null;
  updated_at: string;
  updated_by?: string | null;
  note?: string | null;
}

export interface Variation {
  id: string;
  project_id: string;
  client_request_id?: string | null;
  title: string;
  description?: string | null;
  scope_item_id?: string | null;
  ai_classification?: VariationClassification | null;
  contractor_classification?: VariationClassification | null;
  additional_quantity?: number | null;
  unit?: string | null;
  unit_rate?: number | null;
  total_amount?: number | null;
  completion_date?: string | null;
  final_quantity?: number | null;
  final_amount?: number | null;
  contractor_confirmed_completion?: boolean | null;
  status: VariationStatus;
  approval_status: ApprovalStatus;
  approval_token?: string | null;
  approval_token_hash?: string | null;
  approval_token_expires_at?: string | null;
  client_decision?: ClientDecision | null;
  client_decision_at?: string | null;
  client_comment?: string | null;
  approved_version: number;
  current_version: number;
  pre_work_readiness_score: number;
  completion_readiness_score: number;
  billing_status: BillingStatus;
  // New VaryTrail governance fields
  instruction?: InstructionRecord | null;
  notice_date?: string | null;
  notice_deadline_days?: number | null;
  approval_chain?: ApprovalChainStep[] | null;
  reviewed_confirmed_by?: string | null;
  reviewed_confirmed_at?: string | null;
  rate_source?: 'contract_boq' | 'ai_suggestion' | 'manual' | null;
  ai_suggested_rate?: boolean | null;
  matched_reference?: string | null;
  material_impact?: string | null;
  labour_impact?: string | null;
  schedule_impact_days?: number | null;
  estimated_completion_time?: string | null;
  ai_overridden?: boolean | null;
  version_history?: VariationVersionSnapshot[] | null;
  created_at: string;
  updated_at: string;
  // Relations
  project?: Project;
  scope_item?: ScopeItem | null;
  files?: VariationFile[];
  events?: VariationEvent[];
}

export interface VariationFile {
  id: string;
  variation_id: string;
  file_url: string;
  file_type: string;
  evidence_stage: EvidenceStage | string;
  uploaded_at: string;
  file_name?: string;
}

export interface VariationEvent {
  id: string;
  variation_id: string;
  event_type: string;
  event_details: Record<string, unknown>;
  created_at: string;
}

// AI BOQ Extraction Result item
export interface ExtractedBOQItem {
  item_name: string;
  location: string;
  quantity: number;
  unit: string;
  unit_rate: number;
  total_amount: number;
  specification: string;
  inclusions?: string;
  exclusions?: string;
  uncertain_fields: string[];
  confidence_score: number;
}

// AI Scope Comparison Result
export interface ScopeComparisonResult {
  classified_items: {
    boq_item_id?: string;
    boq_item_name?: string;
    classification: VariationClassification;
    reasoning: string;
    reference_source?: 'BOQ' | 'Drawings' | 'Specs' | 'None';
    reference_detail?: string;
    suggested_additional_quantity?: number | null;
    suggested_unit?: string | null;
    needs_clarification_questions?: string[];
  }[];
  overall_summary: string;
  confidence: 'high' | 'medium' | 'low';
  contract_type_applied?: ContractType;
}
