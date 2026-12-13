import { NextRequest, NextResponse } from 'next/server';
import { extractBOQFromDocument } from '@/lib/gemini';
import { createClient } from '@/lib/supabase/server';
import { isLiveSupabaseConfigured } from '@/lib/supabase/client';
import { assertProjectOwnership, getCurrentUserProfile } from '@/lib/server-helpers';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // 0. Rate limiting & mandatory authentication
    const ip = getClientIp(req);
    const rate = checkRateLimit(`extract-boq:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many extraction requests. Please wait a moment and try again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const profile = await getCurrentUserProfile();
    if (!profile) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: You must be signed in to extract a BOQ.' },
        { status: 401 }
      );
    }

    const contentType = req.headers.get('content-type') || '';

    let base64Data = '';
    let mimeType = 'application/pdf';
    let projectId: string | null = null;
    let fileName = 'boq.pdf';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      projectId = formData.get('projectId') as string | null;

      if (!file) {
        return NextResponse.json(
          { success: false, error: 'No file uploaded. Please upload a PDF quotation or BOQ.' },
          { status: 400 }
        );
      }

      // 1. Strict PDF file type check (Requirement: Accept PDF only)
      const isPdfMime = file.type === 'application/pdf';
      const isPdfName = file.name.toLowerCase().endsWith('.pdf');
      if (!isPdfMime && !isPdfName) {
        return NextResponse.json(
          { success: false, error: 'Invalid file format. Only PDF files are supported for BOQ upload.' },
          { status: 400 }
        );
      }

      // 2. Maximum file size: 10 MB
      const MAX_SIZE_BYTES = 10 * 1024 * 1024;
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json(
          { success: false, error: 'File size exceeds maximum 10MB limit.' },
          { status: 400 }
        );
      }

      // 3. Require projectId and verify project ownership
      if (!projectId) {
        return NextResponse.json(
          { success: false, error: 'Project ID is required for BOQ extraction.' },
          { status: 400 }
        );
      }
      try {
        await assertProjectOwnership(projectId);
      } catch (ownershipErr) {
        const msg = ownershipErr instanceof Error ? ownershipErr.message : 'Project authorization failed.';
        return NextResponse.json({ success: false, error: msg }, { status: 403 });
      }

      mimeType = 'application/pdf';
      fileName = file.name || 'quotation.pdf';
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64Data = buffer.toString('base64');

      // 4. Upload to Supabase Storage if live Supabase is configured
      if (isLiveSupabaseConfigured() && projectId) {
        try {
          const supabase = await createClient();
          const storagePath = `projects/${projectId}/boqs/${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
          
          const { error: uploadError } = await supabase.storage
            .from('project-documents')
            .upload(storagePath, buffer, {
              contentType: 'application/pdf',
              upsert: true,
            });

          if (uploadError) {
            console.warn('Supabase storage upload notice:', uploadError.message);
            // Non-blocking: continue with AI extraction
          }
        } catch (storageErr) {
          console.warn('Storage upload non-critical error:', storageErr);
        }
      }
    } else {
      // JSON body with base64
      const body = await req.json();
      base64Data = body.base64;
      mimeType = body.mimeType || 'application/pdf';
      projectId = body.projectId || null;

      if (!base64Data) {
        return NextResponse.json(
          { success: false, error: 'Missing base64 data in request body.' },
          { status: 400 }
        );
      }

      if (!projectId) {
        return NextResponse.json(
          { success: false, error: 'Project ID is required for BOQ extraction.' },
          { status: 400 }
        );
      }
      try {
        await assertProjectOwnership(projectId);
      } catch (ownershipErr) {
        const msg = ownershipErr instanceof Error ? ownershipErr.message : 'Project authorization failed.';
        return NextResponse.json({ success: false, error: msg }, { status: 403 });
      }
    }

    // 5. Call server-side Gemini API route
    const items = await extractBOQFromDocument(base64Data, mimeType);

    return NextResponse.json({
      success: true,
      items,
      count: items.length,
    });
  } catch (error: unknown) {
    console.error('Error in BOQ extraction route:', error);
    const message = error instanceof Error ? error.message : 'Failed to extract BOQ items';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
