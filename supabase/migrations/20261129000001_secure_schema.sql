-- ============================================================================
-- ClaimGuard Database Migration: Secure Contractor Isolation & Audit Architecture
-- Migration: 20261129000001_secure_schema.sql
-- ============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 2. AUTOMATIC UPDATED_AT TRIGGER FUNCTION
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$;

-- ============================================================================
-- 3. TABLE DEFINITIONS
-- ============================================================================

-- Table 1: profiles
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    business_name TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 2: projects
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contractor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT,
    site_address TEXT,
    status TEXT NOT NULL DEFAULT 'active', -- 'active', 'completed', 'archived'
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 3: scope_items
CREATE TABLE IF NOT EXISTS public.scope_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    location TEXT,
    quantity NUMERIC NOT NULL DEFAULT 0,
    unit TEXT NOT NULL,
    unit_rate NUMERIC NOT NULL DEFAULT 0,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    specification TEXT,
    source TEXT NOT NULL DEFAULT 'manual', -- 'boq_upload', 'manual', 'demo'
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 4: client_requests
CREATE TABLE IF NOT EXISTS public.client_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    request_text TEXT NOT NULL,
    request_date TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    status TEXT NOT NULL DEFAULT 'new', -- 'new', 'analyzed', 'converted', 'ignored'
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 5: variations
CREATE TABLE IF NOT EXISTS public.variations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    client_request_id UUID REFERENCES public.client_requests(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    scope_item_id UUID REFERENCES public.scope_items(id) ON DELETE SET NULL,
    ai_classification TEXT,
    contractor_classification TEXT,
    additional_quantity NUMERIC,
    unit TEXT,
    unit_rate NUMERIC,
    total_amount NUMERIC,
    status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'awaiting_approval', 'approved', 'rejected', 'revision_requested', 'completed'
    approval_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'revision_requested'
    approval_token TEXT UNIQUE,
    approval_token_hash TEXT UNIQUE,
    approval_token_expires_at TIMESTAMPTZ,
    client_decision TEXT, -- 'approve', 'reject', 'request_revision' (or 'Approved', 'Rejected', 'Revision Requested')
    client_decision_at TIMESTAMPTZ,
    client_comment TEXT,
    approved_version INTEGER DEFAULT 0,
    current_version INTEGER DEFAULT 1,
    pre_work_readiness_score INTEGER NOT NULL DEFAULT 0,
    completion_readiness_score INTEGER NOT NULL DEFAULT 0,
    billing_status TEXT NOT NULL DEFAULT 'not_billed', -- 'not_billed', 'billed', 'paid', 'payment_disputed'
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 6: variation_files
CREATE TABLE IF NOT EXISTS public.variation_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variation_id UUID NOT NULL REFERENCES public.variations(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    evidence_stage TEXT NOT NULL, -- 'before', 'during', 'after', 'quotation'
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Table 7: variation_events
CREATE TABLE IF NOT EXISTS public.variation_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variation_id UUID NOT NULL REFERENCES public.variations(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- 'created', 'token_generated', 'approval_opened', 'approved', 'rejected', 'revision_requested', 'photo_uploaded', 'completed', 'billed', 'paid'
    event_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ============================================================================
-- 4. ATTACH UPDATED_AT TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_projects_updated_at ON public.projects;
CREATE TRIGGER trigger_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trigger_scope_items_updated_at ON public.scope_items;
CREATE TRIGGER trigger_scope_items_updated_at
    BEFORE UPDATE ON public.scope_items
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trigger_variations_updated_at ON public.variations;
CREATE TRIGGER trigger_variations_updated_at
    BEFORE UPDATE ON public.variations
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. PERFORMANCE & SECURITY INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_projects_contractor_id ON public.projects(contractor_id);
CREATE INDEX IF NOT EXISTS idx_scope_items_project_id ON public.scope_items(project_id);
CREATE INDEX IF NOT EXISTS idx_client_requests_project_id ON public.client_requests(project_id);
CREATE INDEX IF NOT EXISTS idx_variations_project_id ON public.variations(project_id);
CREATE INDEX IF NOT EXISTS idx_variations_client_request_id ON public.variations(client_request_id);
CREATE INDEX IF NOT EXISTS idx_variations_scope_item_id ON public.variations(scope_item_id);
CREATE INDEX IF NOT EXISTS idx_variation_files_variation_id ON public.variation_files(variation_id);
CREATE INDEX IF NOT EXISTS idx_variation_events_variation_id ON public.variation_events(variation_id);
CREATE INDEX IF NOT EXISTS idx_variations_approval_token ON public.variations(approval_token);
CREATE INDEX IF NOT EXISTS idx_variations_approval_token_hash ON public.variations(approval_token_hash);

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) & ISOLATION POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scope_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variation_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variation_events ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to prevent duplicates
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

DROP POLICY IF EXISTS "projects_select_own" ON public.projects;
DROP POLICY IF EXISTS "projects_insert_own" ON public.projects;
DROP POLICY IF EXISTS "projects_update_own" ON public.projects;
DROP POLICY IF EXISTS "projects_delete_own" ON public.projects;

DROP POLICY IF EXISTS "scope_items_select_own" ON public.scope_items;
DROP POLICY IF EXISTS "scope_items_insert_own" ON public.scope_items;
DROP POLICY IF EXISTS "scope_items_update_own" ON public.scope_items;
DROP POLICY IF EXISTS "scope_items_delete_own" ON public.scope_items;

DROP POLICY IF EXISTS "client_requests_select_own" ON public.client_requests;
DROP POLICY IF EXISTS "client_requests_insert_own" ON public.client_requests;
DROP POLICY IF EXISTS "client_requests_update_own" ON public.client_requests;
DROP POLICY IF EXISTS "client_requests_delete_own" ON public.client_requests;

DROP POLICY IF EXISTS "variations_select_own" ON public.variations;
DROP POLICY IF EXISTS "variations_insert_own" ON public.variations;
DROP POLICY IF EXISTS "variations_update_own" ON public.variations;
DROP POLICY IF EXISTS "variations_delete_own" ON public.variations;

DROP POLICY IF EXISTS "variation_files_select_own" ON public.variation_files;
DROP POLICY IF EXISTS "variation_files_insert_own" ON public.variation_files;
DROP POLICY IF EXISTS "variation_files_delete_own" ON public.variation_files;

DROP POLICY IF EXISTS "variation_events_select_own" ON public.variation_events;
DROP POLICY IF EXISTS "variation_events_insert_own" ON public.variation_events;

-- Profiles: Contractors can only see and edit their own profile
CREATE POLICY "profiles_select_own"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Projects: Contractors can manage ONLY projects where contractor_id = auth.uid()
CREATE POLICY "projects_select_own"
    ON public.projects FOR SELECT
    TO authenticated
    USING (contractor_id = auth.uid());

CREATE POLICY "projects_insert_own"
    ON public.projects FOR INSERT
    TO authenticated
    WITH CHECK (contractor_id = auth.uid());

CREATE POLICY "projects_update_own"
    ON public.projects FOR UPDATE
    TO authenticated
    USING (contractor_id = auth.uid())
    WITH CHECK (contractor_id = auth.uid());

CREATE POLICY "projects_delete_own"
    ON public.projects FOR DELETE
    TO authenticated
    USING (contractor_id = auth.uid());

-- Scope items: Access strictly verified through parent project ownership
CREATE POLICY "scope_items_select_own"
    ON public.scope_items FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = scope_items.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "scope_items_insert_own"
    ON public.scope_items FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = scope_items.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "scope_items_update_own"
    ON public.scope_items FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = scope_items.project_id
            AND projects.contractor_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = scope_items.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "scope_items_delete_own"
    ON public.scope_items FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = scope_items.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

-- Client requests: Access strictly verified through parent project ownership
CREATE POLICY "client_requests_select_own"
    ON public.client_requests FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = client_requests.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "client_requests_insert_own"
    ON public.client_requests FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = client_requests.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "client_requests_update_own"
    ON public.client_requests FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = client_requests.project_id
            AND projects.contractor_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = client_requests.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "client_requests_delete_own"
    ON public.client_requests FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = client_requests.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

-- Variations: Access strictly verified through parent project ownership
CREATE POLICY "variations_select_own"
    ON public.variations FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = variations.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variations_insert_own"
    ON public.variations FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = variations.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variations_update_own"
    ON public.variations FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = variations.project_id
            AND projects.contractor_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = variations.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variations_delete_own"
    ON public.variations FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = variations.project_id
            AND projects.contractor_id = auth.uid()
        )
    );

-- Variation files: Access verified through variation -> project -> contractor ownership
CREATE POLICY "variation_files_select_own"
    ON public.variation_files FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.variations
            JOIN public.projects ON projects.id = variations.project_id
            WHERE variations.id = variation_files.variation_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variation_files_insert_own"
    ON public.variation_files FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.variations
            JOIN public.projects ON projects.id = variations.project_id
            WHERE variations.id = variation_files.variation_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variation_files_delete_own"
    ON public.variation_files FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.variations
            JOIN public.projects ON projects.id = variations.project_id
            WHERE variations.id = variation_files.variation_id
            AND projects.contractor_id = auth.uid()
        )
    );

-- Variation events: Access verified through variation -> project -> contractor ownership
CREATE POLICY "variation_events_select_own"
    ON public.variation_events FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.variations
            JOIN public.projects ON projects.id = variations.project_id
            WHERE variations.id = variation_events.variation_id
            AND projects.contractor_id = auth.uid()
        )
    );

CREATE POLICY "variation_events_insert_own"
    ON public.variation_events FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.variations
            JOIN public.projects ON projects.id = variations.project_id
            WHERE variations.id = variation_events.variation_id
            AND projects.contractor_id = auth.uid()
        )
    );

-- ============================================================================
-- 7. SECURE SERVER FUNCTIONS FOR CLIENT APPROVAL (HASHED TOKEN VERIFICATION)
-- ============================================================================

-- Function to safely fetch public variation details using a raw or hashed token
-- Validates that link is not expired (7 days) and does NOT leak any private contractor data
CREATE OR REPLACE FUNCTION public.get_variation_by_approval_token(token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    token_hash TEXT;
    result JSONB;
BEGIN
    -- Hash incoming token using SHA-256 for secure constant-time comparison
    token_hash := encode(digest(token, 'sha256'), 'hex');

    SELECT json_build_object(
        'id', v.id,
        'project_id', v.project_id,
        'title', v.title,
        'description', v.description,
        'ai_classification', v.ai_classification,
        'contractor_classification', v.contractor_classification,
        'additional_quantity', v.additional_quantity,
        'unit', v.unit,
        'unit_rate', v.unit_rate,
        'total_amount', v.total_amount,
        'status', v.status,
        'approval_status', v.approval_status,
        'approval_token_expires_at', v.approval_token_expires_at,
        'client_decision', v.client_decision,
        'client_decision_at', v.client_decision_at,
        'client_comment', v.client_comment,
        'current_version', v.current_version,
        'approved_version', v.approved_version,
        'pre_work_readiness_score', v.pre_work_readiness_score,
        'project', json_build_object(
            'id', p.id,
            'project_name', p.project_name,
            'client_name', p.client_name,
            'site_address', p.site_address
        ),
        'contractor', json_build_object(
            'business_name', COALESCE(pr.business_name, pr.full_name),
            'full_name', pr.full_name,
            'phone', pr.phone
        ),
        'original_scope_item', (
            SELECT json_build_object(
                'id', si.id,
                'item_name', si.item_name,
                'quantity', si.quantity,
                'unit', si.unit,
                'unit_rate', si.unit_rate,
                'total_amount', si.total_amount,
                'specification', si.specification
            ) FROM public.scope_items si WHERE si.id = v.scope_item_id
        )
    )::jsonb INTO result
    FROM public.variations v
    JOIN public.projects p ON p.id = v.project_id
    JOIN public.profiles pr ON pr.id = p.contractor_id
    WHERE v.approval_token_hash = token_hash
      AND v.approval_token_expires_at > TIMEZONE('utc'::text, NOW());

    RETURN result;
END;
$$;

-- Function for a client to submit their decision (approve, reject, or request_revision)
CREATE OR REPLACE FUNCTION public.submit_client_decision(
    token TEXT,
    decision TEXT,
    comment TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    token_hash TEXT;
    target_var RECORD;
    normalized_decision TEXT;
    new_status TEXT;
    new_approval_status TEXT;
    new_pre_score INTEGER;
    new_approved_version INTEGER;
BEGIN
    token_hash := encode(digest(token, 'sha256'), 'hex');

    -- Find matching active variation (hashed token comparison only)
    SELECT * INTO target_var
    FROM public.variations
    WHERE approval_token_hash = token_hash
      AND approval_token_expires_at > TIMEZONE('utc'::text, NOW());

    IF target_var IS NULL THEN
        RETURN json_build_object('success', false, 'error', 'Invalid or expired approval token.')::jsonb;
    END IF;

    -- Normalize decision: accepts both lower-case and title-case
    IF lower(decision) IN ('approve', 'approved') THEN
        normalized_decision := 'Approved';
        new_status := 'Approved';
        new_approval_status := 'Approved';
        new_approved_version := target_var.current_version;
        new_pre_score := 100;
    ELSIF lower(decision) IN ('reject', 'rejected') THEN
        normalized_decision := 'Rejected';
        new_status := 'Rejected';
        new_approval_status := 'Rejected';
        new_approved_version := target_var.approved_version;
        new_pre_score := 0;
    ELSIF lower(decision) IN ('request_revision', 'revision_requested', 'revision requested') THEN
        normalized_decision := 'Revision Requested';
        new_status := 'Revision Requested';
        new_approval_status := 'Revision Requested';
        new_approved_version := target_var.approved_version;
        new_pre_score := LEAST(target_var.pre_work_readiness_score, 50);
    ELSE
        RETURN json_build_object(
            'success', false,
            'error', 'Invalid decision. Allowed values: approve, reject, request_revision'
        )::jsonb;
    END IF;

    -- Update the variation record
    UPDATE public.variations
    SET client_decision = normalized_decision,
        client_decision_at = TIMEZONE('utc'::text, NOW()),
        client_comment = comment,
        approval_status = new_approval_status,
        status = new_status,
        approved_version = new_approved_version,
        pre_work_readiness_score = new_pre_score,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE id = target_var.id;

    -- Record audit event
    INSERT INTO public.variation_events (variation_id, event_type, event_details)
    VALUES (
        target_var.id,
        CASE
            WHEN normalized_decision = 'Approved' THEN 'approved'
            WHEN normalized_decision = 'Rejected' THEN 'rejected'
            ELSE 'revision_requested'
        END,
        json_build_object(
            'decision', normalized_decision,
            'comment', comment,
            'decided_at', TIMEZONE('utc'::text, NOW()),
            'version', target_var.current_version
        )::jsonb
    );

    RETURN json_build_object(
        'success', true,
        'decision', normalized_decision,
        'variation_id', target_var.id
    )::jsonb;
END;
$$;

-- ============================================================================
-- 8. AUTH USER REGISTRATION TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, business_name, phone)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'business_name', 'Construction Services'),
        COALESCE(NEW.raw_user_meta_data->>'phone', '')
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        business_name = COALESCE(EXCLUDED.business_name, profiles.business_name),
        phone = COALESCE(EXCLUDED.phone, profiles.phone);
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant access on public RPCs to anon and authenticated
GRANT EXECUTE ON FUNCTION public.get_variation_by_approval_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_client_decision(TEXT, TEXT, TEXT) TO anon, authenticated;
