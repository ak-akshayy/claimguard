import { Project, ScopeItem, ClientRequest, Variation, VariationFile, VariationEvent } from '@/types/database';

export const DEMO_PROJECT_ID = 'demo-proj-2bhk-delhi';
export const DEMO_REQUEST_ID = 'demo-req-spotlight-ceiling';
export const DEMO_VARIATION_ID = 'demo-var-spotlight-01';
export const DEMO_APPROVAL_TOKEN = 'cg_demo_token_sharma2026';

export const DEMO_CONTRACTOR = {
  id: 'contractor-demo-uuid',
  full_name: 'Rajesh Kumar',
  business_name: 'Apex Renovation & Interiors',
  phone: '+91 98101 23456',
  email: 'rajesh@apexrenovations.in',
};

export const DEMO_PROJECT: Project = {
  id: DEMO_PROJECT_ID,
  contractor_id: DEMO_CONTRACTOR.id,
  project_name: '2BHK Renovation, Delhi',
  client_name: 'Sharma Residence (Amit Sharma)',
  client_phone: '+91 98712 34567',
  site_address: 'Flat 402, Tower B, Green Meadows, Sector 62, Noida / Delhi NCR',
  status: 'Active',
  created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  scope_items_count: 4,
  variations_count: 1,
  approved_variations_total: 0,
  pending_variations_total: 5100,
};

export const DEMO_SCOPE_ITEMS: ScopeItem[] = [
  {
    id: 'demo-scope-false-ceiling',
    project_id: DEMO_PROJECT_ID,
    item_name: 'False ceiling',
    location: 'Drawing room & Bedrooms',
    quantity: 400,
    unit: 'sq ft',
    unit_rate: 95,
    total_amount: 38000,
    specification: 'Gypsum board channel false ceiling with cove lighting provisions',
    source: 'demo',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-scope-wall-painting',
    project_id: DEMO_PROJECT_ID,
    item_name: 'Wall painting',
    location: 'All interior walls and ceiling',
    quantity: 1200,
    unit: 'sq ft',
    unit_rate: 18,
    total_amount: 21600,
    specification: '2 coats tractor emulsion over 2 coats Birla white putty and 1 primer coat',
    source: 'demo',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-scope-electrical-points',
    project_id: DEMO_PROJECT_ID,
    item_name: 'Electrical points',
    location: 'Throughout flat',
    quantity: 12,
    unit: 'points',
    unit_rate: 850,
    total_amount: 10200,
    specification: 'Modular electrical switch points including concealed copper wiring and box',
    source: 'demo',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-scope-floor-tiles',
    project_id: DEMO_PROJECT_ID,
    item_name: 'Vitrified floor tiles',
    location: 'Living and dining area',
    quantity: 800,
    unit: 'sq ft',
    unit_rate: 75,
    total_amount: 60000,
    specification: '600x1200mm double charged vitrified tiles laying with spacer grout',
    source: 'demo',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_CLIENT_REQUEST_TEXT =
  'Drawing room mein 6 extra spotlight lagwa do aur false ceiling thoda extend kar do.';

export const DEMO_CLIENT_REQUEST: ClientRequest = {
  id: DEMO_REQUEST_ID,
  project_id: DEMO_PROJECT_ID,
  request_text: DEMO_CLIENT_REQUEST_TEXT,
  request_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  status: 'Converted',
  created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
};

export const DEMO_VARIATION: Variation = {
  id: DEMO_VARIATION_ID,
  project_id: DEMO_PROJECT_ID,
  client_request_id: DEMO_REQUEST_ID,
  title: 'Drawing Room: 6 Extra Spotlights & Ceiling Extension',
  description:
    'Client requested verbal change on site: 6 additional LED COB spotlight points wired to existing switchboard, plus 35 sq ft extension of gypsum cove perimeter in Drawing Room.',
  scope_item_id: 'demo-scope-electrical-points',
  ai_classification: 'Potential Additional Work',
  contractor_classification: 'Potential Additional Work',
  additional_quantity: 6,
  unit: 'points',
  unit_rate: 850,
  total_amount: 5100,
  status: 'Awaiting Approval',
  approval_status: 'Pending',
  approval_token: DEMO_APPROVAL_TOKEN,
  approval_token_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  client_decision: null,
  client_decision_at: null,
  client_comment: null,
  approved_version: 1,
  current_version: 1,
  pre_work_readiness_score: 70, // Scope + Rate + Token generated; awaiting client click
  completion_readiness_score: 10,
  billing_status: 'Unbilled',
  created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
};

export const DEMO_VARIATION_FILES: VariationFile[] = [
  {
    id: 'demo-file-1',
    variation_id: DEMO_VARIATION_ID,
    file_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80',
    file_type: 'image/jpeg',
    evidence_stage: 'before',
    uploaded_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    file_name: 'Site_Condition_Drawing_Room_Before.jpg',
  },
];

export const DEMO_VARIATION_EVENTS: VariationEvent[] = [
  {
    id: 'demo-event-1',
    variation_id: DEMO_VARIATION_ID,
    event_type: 'created',
    event_details: {
      by: 'contractor',
      note: 'Extracted from verbal site discussion',
    },
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-event-2',
    variation_id: DEMO_VARIATION_ID,
    event_type: 'token_generated',
    event_details: {
      token: DEMO_APPROVAL_TOKEN,
      expires_in_days: 7,
    },
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
