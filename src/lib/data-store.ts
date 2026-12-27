import {
  Project,
  ScopeItem,
  ClientRequest,
  Variation,
  VariationFile,
  VariationEvent,
  ClientDecision,
  VariationClassification,
} from '@/types/database';
import {
  DEMO_PROJECT,
  DEMO_PROJECT_ID,
  DEMO_SCOPE_ITEMS,
  DEMO_CLIENT_REQUESTS,
  DEMO_VARIATIONS,
  DEMO_VARIATION_ID,
  DEMO_VARIATION_FILES,
  DEMO_VARIATION_EVENTS,
  DEMO_CONTRACTOR,
} from './demo-data';
import { isLiveSupabaseConfigured, supabase } from './supabase/client';
import { calculatePreWorkReadiness, calculateCompletionReadiness } from './formatters';

const STORAGE_KEY_PREFIX = 'claimguard_data_v1_';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getLocalStore<T>(key: string, defaultValue: T): T {
  if (!isBrowser()) return defaultValue;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocalStore<T>(key: string, val: T): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(val));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export const dataStore = {
  // Check if live Supabase is active AND a user is signed in with Supabase Auth
  isSupabaseActive(): boolean {
    return isLiveSupabaseConfigured();
  },

  async hasLiveAuthUser(): Promise<boolean> {
    if (!isLiveSupabaseConfigured()) return false;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return Boolean(session?.user);
    } catch {
      return false;
    }
  },

  // Current contractor profile
  async getCurrentProfile() {
    if (await this.hasLiveAuthUser()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data) return data;
      }
    }
    return getLocalStore('profile', DEMO_CONTRACTOR);
  },

  async updateProfile(profile: Partial<typeof DEMO_CONTRACTOR>) {
    if (await this.hasLiveAuthUser()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').update(profile).eq('id', user.id);
      }
    }
    const current = await this.getCurrentProfile();
    const updated = { ...current, ...profile };
    setLocalStore('profile', updated);
    return updated;
  },

  // ----------------------------------------------------
  // PROJECTS
  // ----------------------------------------------------
  async getProjects(): Promise<Project[]> {
    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data;
    }

    let projects = getLocalStore<Project[]>('projects', []);
    if (projects.length === 0) {
      // Seed with Dubai Villa demo project by default for instant delight
      projects = [DEMO_PROJECT];
      setLocalStore('projects', projects);
      setLocalStore(`scope_${DEMO_PROJECT.id}`, DEMO_SCOPE_ITEMS);
      setLocalStore(`requests_${DEMO_PROJECT.id}`, DEMO_CLIENT_REQUESTS);
      setLocalStore(`variations_${DEMO_PROJECT.id}`, DEMO_VARIATIONS);
      for (const v of DEMO_VARIATIONS) {
        setLocalStore(
          `files_${v.id}`,
          DEMO_VARIATION_FILES.filter((f) => f.variation_id === v.id)
        );
      }
      setLocalStore(`events_${DEMO_VARIATION_ID}`, DEMO_VARIATION_EVENTS);
    }

    // Enhance with live counts
    return projects.map((p) => {
      const vars = getLocalStore<Variation[]>(`variations_${p.id}`, []);
      const scopes = getLocalStore<ScopeItem[]>(`scope_${p.id}`, []);
      const approvedTotal = vars
        .filter((v) => v.approval_status === 'Approved')
        .reduce((sum, v) => sum + (v.total_amount || 0), 0);
      const pendingTotal = vars
        .filter((v) => v.approval_status === 'Pending' || v.approval_status === 'Awaiting Approval' || v.status === 'Awaiting Approval')
        .reduce((sum, v) => sum + (v.total_amount || 0), 0);

      return {
        ...p,
        scope_items_count: scopes.length,
        variations_count: vars.length,
        approved_variations_total: approvedTotal,
        pending_variations_total: pendingTotal,
      };
    });
  },

  async getProject(id: string): Promise<Project | null> {
    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('projects').select('*').eq('id', id).single();
      if (!error && data) return data;
    }
    const projects = await this.getProjects();
    return projects.find((p) => p.id === id) || null;
  },

  async createProject(item: Omit<Project, 'id' | 'created_at'>): Promise<Project> {
    const newProject: Project = {
      ...item,
      id: 'proj_' + Math.random().toString(36).substring(2, 10),
      created_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('projects').insert([newProject]).select().single();
      if (!error && data) return data;
    }

    const projects = getLocalStore<Project[]>('projects', []);
    projects.unshift(newProject);
    setLocalStore('projects', projects);
    return newProject;
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    const existing = await this.getProject(id);
    if (!existing) return null;

    const updated: Project = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase
        .from('projects')
        .update({ ...updates, updated_at: updated.updated_at })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data;
    }

    const projects = getLocalStore<Project[]>('projects', []);
    const idx = projects.findIndex((p) => p.id === id);
    if (idx >= 0) {
      projects[idx] = updated;
      setLocalStore('projects', projects);
    }
    return updated;
  },

  // ----------------------------------------------------
  // SCOPE ITEMS (Original BOQ)
  // ----------------------------------------------------
  async getScopeItems(projectId: string): Promise<ScopeItem[]> {
    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase
        .from('scope_items')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });
      if (!error && data) return data;
    }

    return getLocalStore<ScopeItem[]>(`scope_${projectId}`, []);
  },

  async saveScopeItems(
    projectId: string,
    items: Omit<ScopeItem, 'id' | 'created_at' | 'project_id'>[]
  ): Promise<ScopeItem[]> {
    const formatted: ScopeItem[] = items.map((it) => ({
      ...it,
      id: 'scope_' + Math.random().toString(36).substring(2, 10),
      project_id: projectId,
      created_at: new Date().toISOString(),
    }));

    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('scope_items').insert(formatted).select();
      if (!error && data) return data;
    }

    const current = await this.getScopeItems(projectId);
    const combined = [...current, ...formatted];
    setLocalStore(`scope_${projectId}`, combined);
    return combined;
  },

  async updateScopeItem(id: string, projectId: string, updates: Partial<ScopeItem>): Promise<ScopeItem | null> {
    if (await this.hasLiveAuthUser()) {
      const { data } = await supabase.from('scope_items').update(updates).eq('id', id).select().single();
      if (data) return data;
    }
    const items = await this.getScopeItems(projectId);
    const idx = items.findIndex((i) => i.id === id);
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...updates };
      setLocalStore(`scope_${projectId}`, items);
      return items[idx];
    }
    return null;
  },

  async deleteScopeItem(id: string, projectId: string): Promise<void> {
    if (await this.hasLiveAuthUser()) {
      await supabase.from('scope_items').delete().eq('id', id);
      return;
    }
    const items = await this.getScopeItems(projectId);
    const filtered = items.filter((i) => i.id !== id);
    setLocalStore(`scope_${projectId}`, filtered);
  },

  // ----------------------------------------------------
  // CLIENT REQUESTS
  // ----------------------------------------------------
  async getClientRequests(projectId: string): Promise<ClientRequest[]> {
    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase
        .from('client_requests')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return getLocalStore<ClientRequest[]>(`requests_${projectId}`, []);
  },

  async createClientRequest(projectId: string, requestText: string): Promise<ClientRequest> {
    const newReq: ClientRequest = {
      id: 'req_' + Math.random().toString(36).substring(2, 10),
      project_id: projectId,
      request_text: requestText,
      request_date: new Date().toISOString(),
      status: 'Pending',
      created_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('client_requests').insert([newReq]).select().single();
      if (!error && data) return data;
    }

    const requests = await this.getClientRequests(projectId);
    requests.unshift(newReq);
    setLocalStore(`requests_${projectId}`, requests);
    return newReq;
  },

  // ----------------------------------------------------
  // VARIATIONS
  // ----------------------------------------------------
  async getVariations(projectId?: string): Promise<Variation[]> {
    if (await this.hasLiveAuthUser()) {
      let query = supabase.from('variations').select('*').order('created_at', { ascending: false });
      if (projectId) {
        query = query.eq('project_id', projectId);
      }
      const { data, error } = await query;
      if (!error && data) return data;
    }

    if (projectId) {
      return getLocalStore<Variation[]>(`variations_${projectId}`, []);
    }

    // Collect all variations across all projects
    const projects = await this.getProjects();
    const allVars: Variation[] = [];
    for (const p of projects) {
      const vars = getLocalStore<Variation[]>(`variations_${p.id}`, []);
      allVars.push(...vars);
    }
    return allVars.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async getVariation(id: string): Promise<Variation | null> {
    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('variations').select('*').eq('id', id).single();
      if (!error && data) return data;
    }

    const all = await this.getVariations();
    return all.find((v) => v.id === id) || null;
  },

  async createVariation(variation: Omit<Variation, 'id' | 'created_at' | 'updated_at'>): Promise<Variation> {
    if (isBrowser() && window.localStorage.getItem('varytrail_plan') !== 'paid') {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const allVars = await this.getVariations();
      const monthlyCount = allVars.filter((v) => new Date(v.created_at) >= monthStart).length;
      if (monthlyCount >= 3) {
        throw new Error(
          'Free plan limit reached (3 variations/month). Upgrade to Contractor (₹499/mo) on /pricing for unlimited variations.'
        );
      }
    }

    const preScore = calculatePreWorkReadiness(variation);
    const newVar: Variation = {
      ...variation,
      id: 'var_' + Math.random().toString(36).substring(2, 10),
      pre_work_readiness_score: preScore,
      completion_readiness_score: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      const { data, error } = await supabase.from('variations').insert([newVar]).select().single();
      if (!error && data) return data;
    }

    const vars = getLocalStore<Variation[]>(`variations_${newVar.project_id}`, []);
    vars.unshift(newVar);
    setLocalStore(`variations_${newVar.project_id}`, vars);

    // Record creation event
    await this.recordEvent(newVar.id, 'created', {
      title: newVar.title,
      amount: newVar.total_amount,
    });

    return newVar;
  },

  async updateVariation(id: string, updates: Partial<Variation>): Promise<Variation | null> {
    const target = await this.getVariation(id);
    if (!target) return null;

    const files = await this.getVariationFiles(id);
    const updated: Variation = {
      ...target,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // Recalculate readiness scores
    updated.pre_work_readiness_score = calculatePreWorkReadiness(updated, files);
    updated.completion_readiness_score = calculateCompletionReadiness(updated, files);

    if (await this.hasLiveAuthUser()) {
      const { data } = await supabase.from('variations').update(updated).eq('id', id).select().single();
      if (data) return data;
    }

    const vars = getLocalStore<Variation[]>(`variations_${target.project_id}`, []);
    const idx = vars.findIndex((v) => v.id === id);
    if (idx >= 0) {
      vars[idx] = updated;
      setLocalStore(`variations_${target.project_id}`, vars);
    }
    return updated;
  },

  async reviseVariationVersion(
    id: string,
    updates: {
      title: string;
      description: string;
      additional_quantity: number;
      unit: string;
      unit_rate: number;
      total_amount: number;
      note?: string;
    },
    actorName: string = 'Contractor'
  ): Promise<Variation | null> {
    const target = await this.getVariation(id);
    if (!target) return null;

    const prevVersion = target.current_version || 1;
    const snapshot = {
      version: prevVersion,
      title: target.title,
      description: target.description,
      additional_quantity: target.additional_quantity,
      unit: target.unit,
      unit_rate: target.unit_rate,
      total_amount: target.total_amount,
      contractor_classification: target.contractor_classification,
      approval_status: target.approval_status,
      approved_at: target.client_decision_at || null,
      updated_at: new Date().toISOString(),
      updated_by: actorName,
      note: updates.note || `Locked v${prevVersion} before revising to v${prevVersion + 1}`,
    };

    const nextVersion = prevVersion + 1;
    const nextHistory = [...(target.version_history || []), snapshot];
    const freshChain = [
      { role: 'consultant' as const, label: 'Consultant', decision: 'pending' as const, decided_by: null, timestamp: null, comment: null, version: nextVersion },
      { role: 'project_manager' as const, label: 'Project Manager', decision: 'pending' as const, decided_by: null, timestamp: null, comment: null, version: nextVersion },
      { role: 'client' as const, label: 'Client', decision: 'pending' as const, decided_by: null, timestamp: null, comment: null, version: nextVersion },
    ];

    const updated = await this.updateVariation(id, {
      ...updates,
      current_version: nextVersion,
      approved_version: 0,
      approval_status: 'Pending',
      status: 'Awaiting Approval',
      approval_token: null,
      approval_token_expires_at: null,
      client_decision: null,
      client_decision_at: null,
      client_comment: null,
      approval_chain: freshChain,
      version_history: nextHistory,
    });

    await this.recordEvent(id, 'version_created', {
      previous_version: prevVersion,
      new_version: nextVersion,
      updated_by: actorName,
      old_total: target.total_amount,
      new_total: updates.total_amount,
      reason: updates.note || 'Scope/quantity/price edited after approval',
    });

    return updated;
  },

  // ----------------------------------------------------
  // CLIENT APPROVAL TOKEN & PUBLIC WORKFLOW
  // ----------------------------------------------------
  async generateApprovalToken(variationId: string): Promise<{ token: string; expiresAt: string }> {
    const token = 'cg_' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
    // Expires after 7 days
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    await this.updateVariation(variationId, {
      approval_token: token,
      approval_token_expires_at: expiresAt,
      approval_status: 'Pending',
      status: 'Awaiting Approval',
    });

    await this.recordEvent(variationId, 'token_generated', {
      token,
      expires_at: expiresAt,
    });

    if (isBrowser()) {
      try {
        const variation = await this.getVariation(variationId);
        if (variation) {
          const project = (await this.getProject(variation.project_id)) || DEMO_PROJECT;
          const contractor = await this.getCurrentProfile();
          await fetch(`/api/approval/${token}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ variation, project, contractor, scopeItem: null }),
          });
        }
      } catch {
        // non-blocking
      }
    }

    return { token, expiresAt };
  },

  async getVariationByApprovalToken(token: string): Promise<{
    variation: Variation;
    project: Project;
    contractor: typeof DEMO_CONTRACTOR;
    scopeItem?: ScopeItem | null;
  } | null> {
    if (this.isSupabaseActive()) {
      const { data, error } = await supabase.rpc('get_variation_by_approval_token', { token });
      if (!error && data) {
        return {
          variation: data,
          project: data.project,
          contractor: data.contractor,
          scopeItem: data.original_scope_item,
        };
      }
    }

    const allVars = await this.getVariations();
    let variation = allVars.find(
      (v) =>
        v.approval_token === token &&
        v.approval_token_expires_at &&
        new Date(v.approval_token_expires_at) > new Date()
    );

    if (!variation) {
      variation = DEMO_VARIATIONS.find(
        (v) =>
          v.approval_token === token &&
          v.approval_token_expires_at &&
          new Date(v.approval_token_expires_at) > new Date()
      );
      if (variation) {
        const scopeItem = variation.scope_item_id
          ? DEMO_SCOPE_ITEMS.find((s) => s.id === variation!.scope_item_id) || null
          : null;
        return { variation, project: DEMO_PROJECT, contractor: DEMO_CONTRACTOR, scopeItem };
      }
      return null;
    }

    const project = (await this.getProject(variation.project_id)) || DEMO_PROJECT;
    const contractor = await this.getCurrentProfile();
    let scopeItem: ScopeItem | null = null;
    if (variation.scope_item_id) {
      const scopes = await this.getScopeItems(project.id);
      scopeItem = scopes.find((s) => s.id === variation.scope_item_id) || null;
    }

    return { variation, project, contractor, scopeItem };
  },

  async submitClientDecision(
    token: string,
    decision: ClientDecision,
    comment: string = ''
  ): Promise<{ success: boolean; error?: string }> {
    if (this.isSupabaseActive()) {
      const { data, error } = await supabase.rpc('submit_client_decision', {
        token,
        decision,
        comment,
      });
      if (!error && data && (data as { success?: boolean }).success) {
        return data as { success: boolean; error?: string };
      }
    }

    const payload = await this.getVariationByApprovalToken(token);
    if (!payload) {
      return { success: false, error: 'Invalid or expired approval link (links expire after 7 days)' };
    }

    const { variation } = payload;
    const now = new Date().toISOString();

    let newStatus: Variation['status'] = 'Awaiting Approval';
    let newApprovalStatus: Variation['approval_status'] = 'Awaiting Approval';
    const isApproved = decision === 'Approved' || decision === 'approve';
    const isRejected = decision === 'Rejected' || decision === 'reject';

    if (isApproved) {
      newStatus = 'Approved';
      newApprovalStatus = 'Approved';
    } else if (isRejected) {
      newStatus = 'Rejected';
      newApprovalStatus = 'Rejected';
    } else if (decision === 'Revision Requested' || decision === 'request_revision') {
      newStatus = 'Revision Requested';
      newApprovalStatus = 'Revision Requested';
    }

    const existingChain = Array.isArray(variation.approval_chain) && variation.approval_chain.length === 3
      ? variation.approval_chain
      : [
          { role: 'consultant' as const, label: 'Consultant', decision: 'approve' as const, timestamp: now, version: variation.current_version },
          { role: 'project_manager' as const, label: 'Project Manager', decision: 'approve' as const, timestamp: now, version: variation.current_version },
          { role: 'client' as const, label: 'Client', decision: 'pending' as const, timestamp: null, version: variation.current_version },
        ];

    const updatedChain = existingChain.map((step) =>
      step.role === 'client'
        ? {
            ...step,
            decision: isApproved ? ('approve' as const) : isRejected ? ('reject' as const) : ('request_revision' as const),
            decided_by: 'Client (Approval Portal)',
            timestamp: now,
            comment: comment || null,
            version: variation.current_version,
          }
        : step
    );

    await this.updateVariation(variation.id, {
      client_decision: decision,
      client_decision_at: now,
      client_comment: comment,
      approval_status: newApprovalStatus,
      status: newStatus,
      approved_version: isApproved ? variation.current_version : variation.approved_version,
      pre_work_readiness_score: isApproved ? 100 : variation.pre_work_readiness_score,
      approval_chain: updatedChain,
    });

    const eventType = isApproved ? 'approved' : isRejected ? 'rejected' : 'revision_requested';
    await this.recordEvent(variation.id, eventType, {
      decision,
      comment,
      timestamp: now,
      version: variation.current_version,
    });

    return { success: true };
  },

  // ----------------------------------------------------
  // EVIDENCE FILES & AUDIT EVENTS
  // ----------------------------------------------------
  async getVariationFiles(variationId: string): Promise<VariationFile[]> {
    if (await this.hasLiveAuthUser()) {
      const { data } = await supabase.from('variation_files').select('*').eq('variation_id', variationId);
      if (data) return data;
    }
    return getLocalStore<VariationFile[]>(`files_${variationId}`, []);
  },

  async uploadVariationFile(
    variationId: string,
    file: { url: string; type: string; stage: VariationFile['evidence_stage']; name?: string }
  ): Promise<VariationFile> {
    const newFile: VariationFile = {
      id: 'file_' + Math.random().toString(36).substring(2, 10),
      variation_id: variationId,
      file_url: file.url,
      file_type: file.type,
      evidence_stage: file.stage,
      file_name: file.name || 'Evidence_Photo.jpg',
      uploaded_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      const { data } = await supabase.from('variation_files').insert([newFile]).select().single();
      if (data) return data;
    }

    const files = await this.getVariationFiles(variationId);
    files.push(newFile);
    setLocalStore(`files_${variationId}`, files);

    // Recompute readiness scores for this variation
    const variation = await this.getVariation(variationId);
    if (variation) {
      const compScore = calculateCompletionReadiness(variation, files);
      await this.updateVariation(variationId, { completion_readiness_score: compScore });
    }

    await this.recordEvent(variationId, 'photo_uploaded', {
      stage: file.stage,
      file_name: newFile.file_name,
    });

    return newFile;
  },

  async getVariationEvents(variationId: string): Promise<VariationEvent[]> {
    if (await this.hasLiveAuthUser()) {
      const { data } = await supabase
        .from('variation_events')
        .select('*')
        .eq('variation_id', variationId)
        .order('created_at', { ascending: true });
      if (data) return data;
    }
    return getLocalStore<VariationEvent[]>(`events_${variationId}`, []);
  },

  async recordEvent(
    variationId: string,
    eventType: VariationEvent['event_type'],
    details: Record<string, unknown>
  ): Promise<void> {
    const newEvent: VariationEvent = {
      id: 'evt_' + Math.random().toString(36).substring(2, 10),
      variation_id: variationId,
      event_type: eventType,
      event_details: details,
      created_at: new Date().toISOString(),
    };

    if (await this.hasLiveAuthUser()) {
      await supabase.from('variation_events').insert([newEvent]);
      return;
    }

    const events = await this.getVariationEvents(variationId);
    events.push(newEvent);
    setLocalStore(`events_${variationId}`, events);
  },

  // ----------------------------------------------------
  // "LOAD DEMO PROJECT" BUTTON
  // ----------------------------------------------------
  async loadDemoProject(): Promise<Project> {
    // Clear or reset demo project to exact prompt specifications
    setLocalStore('profile', DEMO_CONTRACTOR);
    const existingProjects = getLocalStore<Project[]>('projects', []);
    const filtered = existingProjects.filter((p) => p.id !== DEMO_PROJECT_ID);
    filtered.unshift(DEMO_PROJECT);
    setLocalStore('projects', filtered);

    setLocalStore(`scope_${DEMO_PROJECT_ID}`, DEMO_SCOPE_ITEMS);
    setLocalStore(`requests_${DEMO_PROJECT_ID}`, DEMO_CLIENT_REQUESTS);
    setLocalStore(`variations_${DEMO_PROJECT_ID}`, DEMO_VARIATIONS);
    for (const v of DEMO_VARIATIONS) {
      setLocalStore(
        `files_${v.id}`,
        DEMO_VARIATION_FILES.filter((f) => f.variation_id === v.id)
      );
    }
    setLocalStore(`events_${DEMO_VARIATION_ID}`, DEMO_VARIATION_EVENTS);

    return DEMO_PROJECT;
  },
};
