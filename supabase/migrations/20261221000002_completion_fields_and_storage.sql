-- ============================================================================
-- VaryTrail Database Migration 2: Completion Fields & Storage Bucket
-- Migration: 20261221000002_completion_fields_and_storage.sql
-- ============================================================================

-- 1. Add completion tracking columns to variations
ALTER TABLE public.variations
    ADD COLUMN IF NOT EXISTS completion_date TEXT,
    ADD COLUMN IF NOT EXISTS final_quantity NUMERIC,
    ADD COLUMN IF NOT EXISTS final_amount NUMERIC,
    ADD COLUMN IF NOT EXISTS contractor_confirmed_completion BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Add file_name column to variation_files
ALTER TABLE public.variation_files
    ADD COLUMN IF NOT EXISTS file_name TEXT;

-- 3. Create private Storage bucket for BOQ PDFs & evidence photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-documents', 'project-documents', false)
ON CONFLICT (id) DO NOTHING;

-- 4. Storage RLS policies for authenticated contractors
DROP POLICY IF EXISTS "project_docs_insert_auth" ON storage.objects;
DROP POLICY IF EXISTS "project_docs_select_auth" ON storage.objects;
DROP POLICY IF EXISTS "project_docs_update_auth" ON storage.objects;
DROP POLICY IF EXISTS "project_docs_delete_auth" ON storage.objects;

CREATE POLICY "project_docs_insert_auth"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'project-documents');

CREATE POLICY "project_docs_select_auth"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'project-documents');

CREATE POLICY "project_docs_update_auth"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'project-documents');

CREATE POLICY "project_docs_delete_auth"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'project-documents');
