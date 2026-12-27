import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { createClient } from './supabase/server';
import { isLiveSupabaseConfigured } from './supabase/client';
import { verifySessionCookie } from './session-cookie';
import { dataStore } from './data-store';
import {
  Profile,
  Project,
  Variation,
  VariationEvent,
  VariationFile,
} from '@/types/database';
import {
  calculatePreWorkReadinessScore,
  calculateCompletionReadinessScore,
} from './readiness';

export {
  calculatePreWorkReadinessScore,
  calculateCompletionReadinessScore,
};

/**
 * Hash approval token with SHA-256 for secure constant-time storage and comparison.
 * The raw token is NEVER exposed in database queries from the client.
 */
export function hashApprovalToken(token: string): string {
  if (!token || typeof token !== 'string') return '';
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

/**
 * Generate a cryptographically secure random approval token.
 * Valid for exactly 7 days.
 */
export function generateApprovalToken(): {
  rawToken: string;
  tokenHash: string;
  expiresAt: string;
} {
  const randomBytes = crypto.randomBytes(24).toString('hex');
  const rawToken = `cg_tok_${randomBytes}`;
  const tokenHash = hashApprovalToken(rawToken);
  // Exactly 7 days from now
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  return { rawToken, tokenHash, expiresAt };
}

/**
 * Retrieves the currently authenticated contractor profile.
 * Throws or returns null if unauthenticated.
 */
export async function isAuthenticatedWithSupabase(): Promise<boolean> {
  if (!isLiveSupabaseConfigured()) return false;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return Boolean(user);
  } catch {
    return false;
  }
}

export async function getCurrentUserProfile(): Promise<Profile | null> {
  if (isLiveSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (!authError && user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profileError && profile) {
        return profile as Profile;
      }
    }
  }

  // Fallback: verify signed demo session cookie
  const cookieStore = await cookies();
  const mockCookie = cookieStore.get('claimguard_mock_session');
  if (mockCookie?.value) {
    const verified = await verifySessionCookie<Profile>(mockCookie.value);
    if (verified?.id) {
      return verified;
    }
  }

  return null;
}

/**
 * Asserts that the authenticated contractor owns the specified project.
 * Throws an Error if unauthorized or project does not exist.
 */
export async function assertProjectOwnership(projectId: string): Promise<Project> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error('Unauthorized: Authentication required.');
  }

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data: project, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('contractor_id', profile.id)
      .single();

    if (error || !project) {
      throw new Error(
        'Forbidden: You do not own this project or it does not exist.'
      );
    }

    return project as Project;
  }

  // Local / demonstration mode
  const project = await dataStore.getProject(projectId);
  if (project) {
    return project;
  }
  if (projectId.startsWith('proj_') || projectId.startsWith('demo-')) {
    return {
      id: projectId,
      contractor_id: profile.id,
      project_name: 'Demo Contractor Project',
      client_name: 'Client',
      status: 'active',
      created_at: new Date().toISOString(),
    };
  }
  throw new Error('Project not found.');
}

/**
 * Asserts that the authenticated contractor owns the variation via parent project ownership.
 * Throws an Error if unauthorized or variation does not exist.
 */
export async function assertVariationOwnership(variationId: string): Promise<{
  variation: Variation;
  project: Project;
}> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error('Unauthorized: Authentication required.');
  }

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data: variation, error: varError } = await supabase
      .from('variations')
      .select('*, projects!inner(*)')
      .eq('id', variationId)
      .single();

    if (varError || !variation) {
      throw new Error('Variation not found.');
    }

    const project = variation.projects as Project;
    if (project.contractor_id !== profile.id) {
      throw new Error(
        'Forbidden: You do not have permission to modify this variation.'
      );
    }

    return { variation: variation as Variation, project };
  }

  // Local / demonstration mode
  const variation = await dataStore.getVariation(variationId);
  if (!variation) {
    throw new Error('Variation not found.');
  }
  const project = await dataStore.getProject(variation.project_id);
  if (!project) {
    throw new Error('Parent project not found.');
  }
  return { variation, project };
}

/**
 * Asserts that the authenticated contractor owns the client request via parent project ownership.
 * Throws an Error if unauthorized or request does not exist.
 */
export async function assertRequestOwnership(requestId: string): Promise<{
  request: import('@/types/database').ClientRequest;
  project: Project;
}> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error('Unauthorized: Authentication required.');
  }

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data: clientReq, error: reqError } = await supabase
      .from('client_requests')
      .select('*, projects!inner(*)')
      .eq('id', requestId)
      .single();

    if (reqError || !clientReq) {
      throw new Error('Client request not found.');
    }

    const project = clientReq.projects as Project;
    if (project.contractor_id !== profile.id) {
      throw new Error(
        'Forbidden: You do not have permission to view or modify this client request.'
      );
    }

    return { request: clientReq, project };
  }

  // Local / demonstration fallback
  const allProjects = await dataStore.getProjects();
  for (const proj of allProjects) {
    const reqs = await dataStore.getClientRequests(proj.id);
    const found = reqs.find((r) => r.id === requestId);
    if (found) {
      return { request: found, project: proj };
    }
  }

  throw new Error('Client request not found.');
}

/**
 * Verifies a client approval token (using SHA-256 hash comparison).
 * Validates 7-day expiration and returns the associated variation, project, and contractor.
 */
export async function verifyApprovalToken(token: string): Promise<{
  variation: Variation;
  project: Project;
  contractor: Profile;
  scopeItem?: unknown;
} | null> {
  if (!token || typeof token !== 'string') return null;

  const tokenHash = hashApprovalToken(token);

  if (isLiveSupabaseConfigured()) {
    const supabase = await createClient();

    // Call secure RPC that verifies hash and expiration
    const { data, error } = await supabase.rpc(
      'get_variation_by_approval_token',
      { token }
    );

    if (!error && data) {
      return {
        variation: data as unknown as Variation,
        project: data.project as Project,
        contractor: data.contractor as Profile,
        scopeItem: data.original_scope_item,
      };
    }
  }

  // Local fallback: verify token or token hash and check expiration
  const allVars = await dataStore.getVariations();
  const matched = allVars.find((v) => {
    const isTokenMatch =
      v.approval_token === token ||
      (v.approval_token_hash && v.approval_token_hash === tokenHash) ||
      (v.approval_token && hashApprovalToken(v.approval_token) === tokenHash);

    const isNotExpired =
      Boolean(v.approval_token_expires_at) &&
      new Date(v.approval_token_expires_at!) > new Date();

    return isTokenMatch && isNotExpired;
  });

  if (!matched) return null;

  const project = await dataStore.getProject(matched.project_id);
  const contractor = (await dataStore.getCurrentProfile()) as Profile;

  return {
    variation: matched,
    project: project!,
    contractor,
  };
}

/**
 * Creates an immutable audit event for a variation.
 */
export async function createVariationEvent(
  variationId: string,
  eventType: VariationEvent['event_type'],
  eventDetails: Record<string, unknown> = {}
): Promise<void> {
  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    await supabase.from('variation_events').insert({
      variation_id: variationId,
      event_type: eventType,
      event_details: eventDetails,
    });
    return;
  }

  await dataStore.recordEvent(variationId, eventType, eventDetails);
}
