import { NextRequest, NextResponse } from 'next/server';
import { compareScopeWithBOQ } from '@/lib/gemini';
import { ScopeItem } from '@/types/database';
import { assertProjectOwnership } from '@/lib/server-helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clientRequest, boqItems, projectId } = body as {
      clientRequest: string;
      boqItems: ScopeItem[];
      projectId?: string;
    };

    if (!clientRequest || typeof clientRequest !== 'string' || clientRequest.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Client request text is required.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(boqItems)) {
      return NextResponse.json(
        { success: false, error: 'Original BOQ items must be provided as an array.' },
        { status: 400 }
      );
    }

    // Verify contractor owns the project if projectId provided
    if (projectId) {
      try {
        await assertProjectOwnership(projectId);
      } catch (authErr) {
        const msg = authErr instanceof Error ? authErr.message : 'Unauthorized access to project.';
        return NextResponse.json({ success: false, error: msg }, { status: 403 });
      }
    }

    const comparison = await compareScopeWithBOQ(clientRequest.trim(), boqItems);

    // Primary structured classification fields
    const primaryItem = comparison.classified_items?.[0] || {
      classification: 'needs_clarification' as const,
      reasoning: 'No specific comparison item matched.',
      suggested_additional_quantity: null,
      boq_item_id: undefined,
    };

    const structuredResult = {
      classification: primaryItem.classification,
      relevant_scope_item_id: primaryItem.boq_item_id || null,
      reason: primaryItem.reasoning || comparison.overall_summary,
      suggested_additional_quantity: primaryItem.suggested_additional_quantity ?? null,
      confidence: comparison.confidence || 'medium',
      classified_items: comparison.classified_items,
      overall_summary: comparison.overall_summary,
    };

    return NextResponse.json({
      success: true,
      comparison,
      result: structuredResult,
    });
  } catch (error: unknown) {
    console.error('Error in scope comparison route:', error);
    const message = error instanceof Error ? error.message : 'Failed to compare scope with BOQ';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
