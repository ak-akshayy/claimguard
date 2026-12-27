import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { demoTokenStore } from '@/lib/demo-token-store';
import { ClientDecision } from '@/types/database';
import { clientDecisionSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ token: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`approval-get:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const { token } = await context.params;

    if (!token || typeof token !== 'string' || token.trim().length === 0) {
      return NextResponse.json({ success: false, error: 'Approval token is required.' }, { status: 400 });
    }

    const data = (await dataStore.getVariationByApprovalToken(token)) || demoTokenStore.get(token);

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: 'This approval link is invalid or has expired (links expire after 7 days). Please contact your contractor for an updated link.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error fetching approval variation';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`approval-post:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many submission attempts. Please wait a minute and try again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const { token } = await context.params;
    const body = await req.json();

    const validationResult = clientDecisionSchema.safeParse({
      token,
      decision: body.decision,
      comment: body.comment,
    });

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          issues: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { decision, comment } = validationResult.data;
    let result = await dataStore.submitClientDecision(token, decision as ClientDecision, comment || '');

    if (!result.success) {
      const demoUpdated = demoTokenStore.decide(token, decision as ClientDecision, comment || '');
      if (demoUpdated) {
        result = { success: true };
      }
    }

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      decision,
      message: `Your response (${decision}) has been securely recorded. Your contractor has been notified.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error processing decision';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  try {
    const { token } = await context.params;
    if (!token || !token.startsWith('cg_')) {
      return NextResponse.json({ success: false, error: 'Invalid demo token' }, { status: 400 });
    }
    const body = await req.json();
    if (!body?.variation || !body?.project) {
      return NextResponse.json({ success: false, error: 'Missing payload' }, { status: 400 });
    }
    demoTokenStore.set(token, {
      variation: body.variation,
      project: body.project,
      contractor: body.contractor,
      scopeItem: body.scopeItem || null,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to register demo token' }, { status: 500 });
  }
}
