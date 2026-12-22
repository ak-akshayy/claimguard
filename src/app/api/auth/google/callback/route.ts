import { NextRequest, NextResponse } from 'next/server';
import { signSessionCookie } from '@/lib/session-cookie';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const savedState = req.cookies.get('vt_google_oauth_state')?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL('/login?error=google_auth_failed', req.url));
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', req.url));
  }

  try {
    const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/login?error=google_token_failed', req.url));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL('/login?error=google_token_missing', req.url));
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(new URL('/login?error=google_profile_failed', req.url));
    }

    const googleUser = (await userRes.json()) as {
      id?: string;
      email?: string;
      name?: string;
    };

    const email = (googleUser.email || '').trim().toLowerCase();
    const fullName = (googleUser.name || email.split('@')[0] || 'Contractor').trim();

    const profile = {
      id: `google_${googleUser.id || Buffer.from(email).toString('hex').slice(0, 12)}`,
      email,
      full_name: fullName,
      business_name: `${fullName} Contracting`,
      phone: '',
      created_at: new Date().toISOString(),
    };

    const signed = await signSessionCookie(profile);
    const res = NextResponse.redirect(new URL('/dashboard', req.url));
    res.cookies.delete('vt_google_oauth_state');
    res.cookies.set('claimguard_mock_session', signed, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.redirect(new URL('/login?error=google_callback_error', req.url));
  }
}
