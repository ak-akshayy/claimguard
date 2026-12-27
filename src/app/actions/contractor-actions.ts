'use server';

import {
  projectCreateSchema,
  projectUpdateSchema,
  scopeItemCreateSchema,
  variationCreateSchema,
  variationUpdateSchema,
  clientRequestCreateSchema,
} from '@/lib/validations';
import {
  assertProjectOwnership,
  assertVariationOwnership,
  getCurrentUserProfile,
  generateApprovalToken,
  createVariationEvent,
  calculatePreWorkReadinessScore,
  calculateCompletionReadinessScore,
  isAuthenticatedWithSupabase,
} from '@/lib/server-helpers';
import { createClient } from '@/lib/supabase/server';
import { isLiveSupabaseConfigured } from '@/lib/supabase/client';
import { dataStore } from '@/lib/data-store';
import { BillingStatus, VariationFile } from '@/types/database';

/**
 * Server action to create a project with contractor ownership verification
 */
export async function createProjectAction(rawInput: unknown) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error('Unauthorized: You must be logged in to create a project.');
  }

  const parsed = projectCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid input',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  const projectData = {
    ...parsed.data,
    contractor_id: profile.id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .insert(projectData)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, project: data };
  }

  const created = await dataStore.createProject(projectData);
  return { success: true, project: created };
}

/**
 * Server action to update a project ensuring ownership
 */
export async function updateProjectAction(projectId: string, rawInput: unknown) {
  await assertProjectOwnership(projectId);

  const parsed = projectUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid input',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', projectId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, project: data };
  }

  const updated = await dataStore.updateProject(projectId, parsed.data);
  return { success: true, project: updated };
}

/**
 * Server action to create a variation claim with ownership assertion
 */
export async function createVariationAction(rawInput: unknown) {
  const parsed = variationCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid input',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  // Verify contractor owns the parent project
  await assertProjectOwnership(parsed.data.project_id);

  // Free plan enforcement: max 3 variations per calendar month
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  let monthlyCount = 0;
  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { count } = await supabase
      .from('variations')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', monthStart.toISOString());
    monthlyCount = count || 0;
  } else {
    const allVars = await dataStore.getVariations();
    monthlyCount = allVars.filter((v) => new Date(v.created_at) >= monthStart).length;
  }

  if (monthlyCount >= 3) {
    return {
      success: false,
      error:
        'Free plan limit reached (3 variations/month). Upgrade to Contractor (₹499/mo) on /pricing for unlimited variations.',
    };
  }

  // Guardrail: Prevent duplicate variation creation from same client request
  if (parsed.data.client_request_id) {
    if (await isAuthenticatedWithSupabase()) {
      const supabase = await createClient();
      const { data: existing } = await supabase
        .from('variations')
        .select('id, title')
        .eq('client_request_id', parsed.data.client_request_id)
        .maybeSingle();
      if (existing) {
        return {
          success: false,
          error: `A variation claim ("${existing.title}") has already been created for this client request.`,
        };
      }
    } else {
      const allVars = await dataStore.getVariations();
      const existing = allVars.find((v) => v.client_request_id === parsed.data.client_request_id);
      if (existing) {
        return {
          success: false,
          error: `A variation claim ("${existing.title}") has already been created for this client request.`,
        };
      }
    }
  }

  const initialScore = calculatePreWorkReadinessScore(parsed.data);

  const variationRecord = {
    ...parsed.data,
    approved_version: 0,
    current_version: 1,
    pre_work_readiness_score: initialScore,
    completion_readiness_score: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('variations')
      .insert(variationRecord)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    await createVariationEvent(data.id, 'created', {
      title: data.title,
      amount: data.total_amount,
    });

    return { success: true, variation: data };
  }

  const created = await dataStore.createVariation(variationRecord);
  return { success: true, variation: created };
}

/**
 * Server action to generate a secure 7-day client approval link
 */
export async function generateApprovalLinkAction(variationId: string) {
  const { variation } = await assertVariationOwnership(variationId);

  const { rawToken, tokenHash, expiresAt } = generateApprovalToken();

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { error } = await supabase
      .from('variations')
      .update({
        approval_token: null,
        approval_token_hash: tokenHash,
        approval_token_expires_at: expiresAt,
        status: 'awaiting_approval',
        approval_status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', variation.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await createVariationEvent(variation.id, 'token_generated', {
      expires_at: expiresAt,
    });

    return { success: true, token: rawToken, expiresAt };
  }

  await dataStore.updateVariation(variation.id, {
    approval_token: rawToken,
    approval_token_hash: tokenHash,
    approval_token_expires_at: expiresAt,
    status: 'Awaiting Approval',
    approval_status: 'Pending',
  });

  return { success: true, token: rawToken, expiresAt };
}

/**
 * Server action to save confirmed BOQ scope items to a project
 * Ensures contractor owns the project before inserting.
 */
export async function saveScopeItemsAction(
  projectId: string,
  rawItems: Array<{
    item_name: string;
    location?: string;
    quantity: number;
    unit: string;
    unit_rate: number;
    total_amount: number;
    specification?: string;
    source?: string;
  }>
) {
  // 1. Verify ownership
  await assertProjectOwnership(projectId);

  if (!rawItems || rawItems.length === 0) {
    return { success: false, error: 'No scope items provided to save.' };
  }

  // 2. Validate and format each item
  const validatedItems = rawItems.map((item) => {
    const q = Number(item.quantity) || 0;
    const r = Number(item.unit_rate) || 0;
    const calculatedTotal = q * r;
    return {
      item_name: item.item_name.trim() || 'Work Item',
      location: (item.location || 'Site General').trim(),
      quantity: q,
      unit: (item.unit || 'units').trim(),
      unit_rate: r,
      total_amount: item.total_amount && Number(item.total_amount) > 0 ? Number(item.total_amount) : calculatedTotal,
      specification: item.specification ? item.specification.trim() : null,
      source: item.source || 'boq_upload',
    };
  });

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const rowsToInsert = validatedItems.map((it) => ({
      ...it,
      project_id: projectId,
    }));

    const { data, error } = await supabase.from('scope_items').insert(rowsToInsert).select();
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, items: data };
  }

  const saved = await dataStore.saveScopeItems(projectId, validatedItems);
  return { success: true, items: saved };
}

/**
 * Server action to create a client request with ownership assertion
 */
export async function createClientRequestAction(rawInput: unknown) {
  const parsed = clientRequestCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid input',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  // Verify ownership of the target project
  await assertProjectOwnership(parsed.data.project_id);

  const requestDate = parsed.data.request_date || new Date().toISOString();

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('client_requests')
      .insert({
        project_id: parsed.data.project_id,
        request_text: parsed.data.request_text.trim(),
        request_date: requestDate,
        status: parsed.data.status || 'new',
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, request: data };
  }

  const created = await dataStore.createClientRequest(
    parsed.data.project_id,
    parsed.data.request_text.trim()
  );
  return { success: true, request: created };
}

/**
 * Server action to submit completion form:
 * - completion date
 * - final quantity
 * - final amount
 * - contractor completion confirmation
 * Updates variation, recalculates readiness score, and verifies contractor ownership.
 */
export async function submitCompletionFormAction(
  variationId: string,
  input: {
    completion_date?: string;
    final_quantity?: number;
    final_amount?: number;
    contractor_confirmed_completion?: boolean;
  }
) {
  const { variation } = await assertVariationOwnership(variationId);

  const completionDate = input.completion_date?.trim() || new Date().toISOString().split('T')[0];
  const finalQuantity = input.final_quantity && Number(input.final_quantity) > 0
    ? Number(input.final_quantity)
    : variation.additional_quantity ?? 0;
  const finalAmount = input.final_amount && Number(input.final_amount) > 0
    ? Number(input.final_amount)
    : variation.total_amount ?? 0;
  const confirmed = Boolean(input.contractor_confirmed_completion);

  const updatedStatus = confirmed ? 'Completed' : variation.status;

  const currentFiles = await isAuthenticatedWithSupabase()
    ? await (async () => {
        const supabase = await createClient();
        const { data } = await supabase.from('variation_files').select('*').eq('variation_id', variation.id);
        return (data || []) as VariationFile[];
      })()
    : await dataStore.getVariationFiles(variation.id);

  const updatedVariationData = {
    ...variation,
    completion_date: completionDate,
    final_quantity: finalQuantity,
    final_amount: finalAmount,
    contractor_confirmed_completion: confirmed,
    status: updatedStatus,
  };

  const newCompletionScore = calculateCompletionReadinessScore(updatedVariationData, currentFiles);

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('variations')
      .update({
        completion_date: completionDate,
        final_quantity: finalQuantity,
        final_amount: finalAmount,
        contractor_confirmed_completion: confirmed,
        status: updatedStatus,
        completion_readiness_score: newCompletionScore,
        updated_at: new Date().toISOString(),
      })
      .eq('id', variation.id)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    await createVariationEvent(variation.id, 'completed', {
      completion_date: completionDate,
      final_quantity: finalQuantity,
      final_amount: finalAmount,
      confirmed_by_contractor: confirmed,
      new_score: newCompletionScore,
    });

    return { success: true, variation: data };
  }

  const updated = await dataStore.updateVariation(variation.id, {
    completion_date: completionDate,
    final_quantity: finalQuantity,
    final_amount: finalAmount,
    contractor_confirmed_completion: confirmed,
    status: updatedStatus,
    completion_readiness_score: newCompletionScore,
  });

  await dataStore.recordEvent(variation.id, 'completed', {
    completion_date: completionDate,
    final_quantity: finalQuantity,
    final_amount: finalAmount,
    confirmed_by_contractor: confirmed,
    new_score: newCompletionScore,
  });

  return { success: true, variation: updated };
}

/**
 * Server action to update billing status with contractor ownership verification
 */
export async function updateBillingStatusAction(
  variationId: string,
  billingStatus: BillingStatus
) {
  const { variation } = await assertVariationOwnership(variationId);

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('variations')
      .update({
        billing_status: billingStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', variation.id)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    await createVariationEvent(variation.id, 'billing_updated', {
      billing_status: billingStatus,
    });

    return { success: true, variation: data };
  }

  const updated = await dataStore.updateVariation(variation.id, {
    billing_status: billingStatus,
  });

  await dataStore.recordEvent(variation.id, 'billing_updated', {
    billing_status: billingStatus,
  });

  return { success: true, variation: updated };
}

/**
 * Server action to upload completion evidence photos:
 * - Only allowed if approval_status = approved
 * - Verifies contractor ownership
 * - Maximum 5 images total
 * - Maximum 5 MB per image
 * - Accepts JPG, PNG and WEBP only
 * - Saves files in Supabase Storage (or dataStore fallback)
 * - Recalculates Completion Evidence Readiness Score
 */
export async function uploadCompletionEvidenceAction(
  variationId: string,
  photos: Array<{
    dataUrl: string;
    type: string;
    name: string;
    size?: number;
  }>
) {
  // 1. Verify ownership
  const { variation } = await assertVariationOwnership(variationId);

  // 2. Verify approved status
  const isApproved =
    variation.approval_status === 'Approved' ||
    variation.approval_status === 'approved' ||
    variation.client_decision === 'Approved' ||
    variation.client_decision === 'approve';

  if (!isApproved) {
    return {
      success: false,
      error: 'Completion evidence can only be uploaded after the client has approved the variation.',
    };
  }

  if (!photos || photos.length === 0) {
    return { success: false, error: 'No photos provided for upload.' };
  }

  // 3. Check total image limit (Max 5 images)
  const existingFiles = await isAuthenticatedWithSupabase()
    ? await (async () => {
        const supabase = await createClient();
        const { data } = await supabase
          .from('variation_files')
          .select('*')
          .eq('variation_id', variation.id)
          .eq('evidence_stage', 'after');
        return data || [];
      })()
    : (await dataStore.getVariationFiles(variation.id)).filter(
        (f) => f.evidence_stage === 'after'
      );

  if (existingFiles.length + photos.length > 5) {
    return {
      success: false,
      error: `Maximum 5 completion photographs allowed. Currently uploaded: ${existingFiles.length}. Attempting to add: ${photos.length}.`,
    };
  }

  // 4. Validate each photo: type (JPG, PNG, WEBP) and size (max 5 MB)
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

  for (const photo of photos) {
    const mime = photo.type?.toLowerCase();
    if (!allowedMimeTypes.includes(mime)) {
      return {
        success: false,
        error: `Invalid file type for "${photo.name}". Only JPG, PNG, and WEBP formats are accepted.`,
      };
    }

    // Estimate base64 size if size property not provided
    const estimatedSize =
      photo.size ||
      (photo.dataUrl.startsWith('data:')
        ? Math.round((photo.dataUrl.length * 3) / 4)
        : 0);

    if (estimatedSize > maxSizeBytes) {
      return {
        success: false,
        error: `File "${photo.name}" exceeds the maximum 5 MB limit.`,
      };
    }
  }

  // 5. Store files and link to variation
  const uploadedFiles: VariationFile[] = [];

  if (await isAuthenticatedWithSupabase()) {
    const supabase = await createClient();

    for (const photo of photos) {
      let publicUrl = photo.dataUrl;

      // Try uploading binary buffer to Supabase Storage
      try {
        if (photo.dataUrl.startsWith('data:')) {
          const base64Data = photo.dataUrl.split(',')[1];
          const buffer = Buffer.from(base64Data, 'base64');
          const ext = photo.name.split('.').pop() || 'jpg';
          const storagePath = `variations/${variation.id}/completion_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;

          const { error: uploadErr } = await supabase.storage
            .from('project-documents')
            .upload(storagePath, buffer, {
              contentType: photo.type,
              upsert: true,
            });

          if (!uploadErr) {
            const { data: signedData } = await supabase.storage
              .from('project-documents')
              .createSignedUrl(storagePath, 60 * 60 * 24 * 7);
            if (signedData?.signedUrl) {
              publicUrl = signedData.signedUrl;
            }
          }
        }
      } catch (err) {
        console.warn('Supabase storage upload notice (falling back to dataUrl):', err);
      }

      const { data: fileRow, error: insertErr } = await supabase
        .from('variation_files')
        .insert({
          variation_id: variation.id,
          file_url: publicUrl,
          file_type: photo.type,
          evidence_stage: 'after',
          file_name: photo.name,
        })
        .select()
        .single();

      if (!insertErr && fileRow) {
        uploadedFiles.push(fileRow as VariationFile);
      }
    }

    // Recalculate score with all files
    const allFiles = (
      await supabase.from('variation_files').select('*').eq('variation_id', variation.id)
    ).data || [];

    const newScore = calculateCompletionReadinessScore(variation, allFiles as VariationFile[]);
    await supabase
      .from('variations')
      .update({
        completion_readiness_score: newScore,
        updated_at: new Date().toISOString(),
      })
      .eq('id', variation.id);

    await createVariationEvent(variation.id, 'photo_uploaded', {
      count: photos.length,
      stage: 'after',
      new_readiness_score: newScore,
    });

    return { success: true, uploaded: uploadedFiles, newScore };
  }

  // Local / fallback mode
  for (const photo of photos) {
    const saved = await dataStore.uploadVariationFile(variation.id, {
      url: photo.dataUrl,
      type: photo.type,
      stage: 'after',
      name: photo.name,
    });
    uploadedFiles.push(saved);
  }

  const allLocalFiles = await dataStore.getVariationFiles(variation.id);
  const updatedVar = await dataStore.getVariation(variation.id);
  const newScore = calculateCompletionReadinessScore(updatedVar || variation, allLocalFiles);

  if (updatedVar) {
    await dataStore.updateVariation(variation.id, {
      completion_readiness_score: newScore,
    });
  }

  return { success: true, uploaded: uploadedFiles, newScore };
}
