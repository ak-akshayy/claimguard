import { z } from 'zod';

// UUID regex pattern validator (accepts standard RFC 4122 UUIDs or demo string prefixes)
export const uuidSchema = z
  .string()
  .min(1, 'ID is required')
  .refine(
    (val) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val) ||
      val.startsWith('demo-') ||
      val.startsWith('proj_') ||
      val.startsWith('var_') ||
      val.startsWith('scope_') ||
      val.startsWith('req_') ||
      val.startsWith('file_') ||
      val.startsWith('evt_') ||
      val.startsWith('contractor_'),
    { message: 'Invalid UUID format' }
  );

// 1. Signup, Login and Profile Schemas
export const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  full_name: z.string().min(1, 'Contractor name is required').max(100),
  business_name: z.string().max(150).optional().default(''),
  phone: z.string().max(25).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().min(1, 'Full name is required').max(100).optional(),
  business_name: z.string().max(150).optional(),
  phone: z.string().max(25).optional(),
});

// 2. Project Schemas
export const projectCreateSchema = z.object({
  project_name: z.string().min(1, 'Project name is required').max(200),
  client_name: z.string().min(1, 'Client name is required').max(100),
  client_phone: z.string().max(25).optional().default(''),
  site_address: z.string().max(500).optional().default(''),
  contract_type: z.enum(['lump_sum', 'remeasurable']).optional().default('remeasurable'),
  drawings_reference: z.string().max(1000).optional().nullable().default(''),
  specs_reference: z.string().max(1000).optional().nullable().default(''),
  status: z
    .enum(['active', 'completed', 'archived', 'Active', 'Completed', 'Archived'])
    .default('active'),
});

export const projectUpdateSchema = projectCreateSchema.partial();

// 3. Scope Item Schemas (Original BOQ)
export const scopeItemCreateSchema = z.object({
  project_id: uuidSchema,
  item_name: z.string().min(1, 'Work item name is required').max(200),
  location: z.string().max(200).optional().default(''),
  quantity: z.coerce.number().positive('Quantity must be greater than zero'),
  unit: z.string().min(1, 'Unit of measurement is required').max(50),
  unit_rate: z.coerce.number().nonnegative('Unit rate cannot be negative'),
  total_amount: z.coerce.number().nonnegative('Total amount cannot be negative'),
  specification: z.string().max(1000).optional().default(''),
  inclusions: z.string().max(1000).optional().default(''),
  exclusions: z.string().max(1000).optional().default(''),
  source: z.string().max(50).default('manual'),
});

export const scopeItemUpdateSchema = scopeItemCreateSchema.omit({ project_id: true }).partial();

// 4. Client Request Schemas
export const clientRequestCreateSchema = z.object({
  project_id: uuidSchema,
  request_text: z.string().min(1, 'Client request text is required').max(3000),
  request_date: z.string().optional(),
  status: z
    .enum(['new', 'analyzed', 'converted', 'ignored', 'Pending', 'Converted', 'Ignored'])
    .default('new'),
});

const variationClassificationEnum = z.enum([
  'Already Included',
  'Potential Additional Work',
  'Quantity or Specification Change',
  'Needs Clarification',
  'already_included',
  'potential_additional_work',
  'quantity_or_spec_change',
  'needs_clarification',
]);

// 5. Variation Schemas
export const variationCreateSchema = z.object({
  project_id: uuidSchema,
  client_request_id: uuidSchema.optional().nullable(),
  title: z.string().min(1, 'Variation title is required').max(250),
  description: z.string().max(3000).optional().default(''),
  scope_item_id: uuidSchema.optional().nullable(),
  ai_classification: variationClassificationEnum.optional().default('Potential Additional Work'),
  contractor_classification: variationClassificationEnum.optional().default('Potential Additional Work'),
  additional_quantity: z.coerce.number().positive('Additional quantity must be greater than zero'),
  unit: z.string().min(1, 'Unit is required').max(50),
  unit_rate: z.coerce.number().positive('Unit rate must be greater than zero'),
  total_amount: z.coerce.number().positive('Total amount must be greater than zero'),
  status: z
    .enum([
      'draft',
      'awaiting_approval',
      'approved',
      'rejected',
      'revision_requested',
      'completed',
      'Draft',
      'Awaiting Approval',
      'Approved',
      'Rejected',
      'Revision Requested',
      'Completed',
    ])
    .default('draft'),
  approval_status: z
    .enum([
      'pending',
      'approved',
      'rejected',
      'revision_requested',
      'Pending',
      'Awaiting Approval',
      'Approved',
      'Rejected',
      'Revision Requested',
    ])
    .default('pending'),
  billing_status: z
    .enum([
      'not_billed',
      'billed',
      'partially_paid',
      'paid',
      'payment_disputed',
      'Unbilled',
      'Not Billed',
      'Billed',
      'Partially Paid',
      'Paid',
      'Payment Disputed',
    ])
    .default('not_billed'),
  completion_date: z.string().optional().nullable(),
  final_quantity: z.coerce.number().positive().optional().nullable(),
  final_amount: z.coerce.number().positive().optional().nullable(),
  contractor_confirmed_completion: z.boolean().optional().nullable(),
  instruction: z
    .object({
      instructed_by: z.string().min(1, 'Instructed by is required').max(150),
      instructed_at: z.string().min(1, 'Instruction date & time is required'),
      channel: z.enum(['verbal', 'whatsapp', 'email', 'site']),
      text: z.string().min(1, 'Instruction text is required').max(3000),
      photo_url: z.string().optional().nullable(),
      photo_name: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  notice_date: z.string().optional().nullable(),
  notice_deadline_days: z.coerce.number().int().min(1).max(365).optional().nullable(),
  approval_chain: z
    .array(
      z.object({
        role: z.enum(['consultant', 'project_manager', 'client']),
        label: z.string(),
        decision: z.enum(['pending', 'approve', 'reject', 'request_revision']),
        decided_by: z.string().optional().nullable(),
        timestamp: z.string().optional().nullable(),
        comment: z.string().optional().nullable(),
        version: z.number().int().min(1),
      })
    )
    .optional()
    .nullable(),
  reviewed_confirmed_by: z.string().max(150).optional().nullable(),
  reviewed_confirmed_at: z.string().optional().nullable(),
  rate_source: z.enum(['contract_boq', 'ai_suggestion', 'manual']).optional().nullable(),
  ai_suggested_rate: z.boolean().optional().nullable(),
  matched_reference: z.string().max(500).optional().nullable(),
  material_impact: z.string().max(500).optional().nullable(),
  labour_impact: z.string().max(500).optional().nullable(),
  schedule_impact_days: z.coerce.number().int().min(0).max(365).optional().nullable(),
  estimated_completion_time: z.string().max(200).optional().nullable(),
  ai_overridden: z.boolean().optional().nullable(),
});

export const variationUpdateSchema = variationCreateSchema.omit({ project_id: true }).partial();

// 6. Client Decision Schema (Public Token Flow)
export const clientDecisionSchema = z.object({
  token: z.string().min(8, 'Valid approval token is required'),
  decision: z.enum([
    'approve',
    'reject',
    'request_revision',
    'Approved',
    'Rejected',
    'Revision Requested',
  ]),
  comment: z.string().max(2000).optional().default(''),
});

// 7. Variation File Schema
export const variationFileSchema = z.object({
  variation_id: uuidSchema,
  file_url: z.string().url('File URL must be a valid URL').or(z.string().startsWith('data:image/')),
  file_type: z.string().min(1, 'File type is required'),
  evidence_stage: z.enum(['before', 'during', 'after', 'quotation', 'boq']),
  file_name: z.string().max(255).optional(),
});
