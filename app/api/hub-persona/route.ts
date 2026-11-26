import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  canUseHubPersonaPreview,
  hubPersonaFromForm,
  serializeHubPersona,
  HUB_PERSONA_COOKIE,
} from '@/lib/hub-persona';

const COOKIE_MAX_AGE = 60 * 60 * 8;

async function requirePreviewAccess() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return { error: NextResponse.json({ error: 'Sign in required.' }, { status: 401 }) };
  }
  if (!canUseHubPersonaPreview(user.email)) {
    return { error: NextResponse.json({ error: 'Persona preview is not enabled for this account.' }, { status: 403 }) };
  }
  return { user };
}

/** One-click GET: /api/hub-persona?as=loan_officer&redirectTo=/ */
export async function GET(request: NextRequest) {
  const gate = await requirePreviewAccess();
  if ('error' in gate) return gate.error;

  const { searchParams } = new URL(request.url);
  const persona = hubPersonaFromForm(searchParams.get('as'), searchParams.get('loEmail'));
  if (!persona) {
    return NextResponse.json({ error: 'Invalid persona.' }, { status: 400 });
  }

  const redirectTo = searchParams.get('redirectTo') ?? '/';
  const safeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/';
  const res = NextResponse.redirect(new URL(safeRedirect, request.url));
  res.cookies.set(HUB_PERSONA_COOKIE, serializeHubPersona(persona), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}

export async function POST(request: NextRequest) {
  const gate = await requirePreviewAccess();
  if ('error' in gate) return gate.error;

  let body: { as?: string; loEmail?: string; redirectTo?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const persona = hubPersonaFromForm(body.as ?? null, body.loEmail ?? null);
  if (!persona) {
    return NextResponse.json({ error: 'Invalid persona.' }, { status: 400 });
  }

  const redirectTo = body.redirectTo;
  if (redirectTo) {
    const safeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/';
    const res = NextResponse.redirect(new URL(safeRedirect, request.url));
    res.cookies.set(HUB_PERSONA_COOKIE, serializeHubPersona(persona), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === 'production',
    });
    return res;
  }

  const res = NextResponse.json({ ok: true, persona });
  res.cookies.set(HUB_PERSONA_COOKIE, serializeHubPersona(persona), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}

export async function DELETE() {
  const gate = await requirePreviewAccess();
  if ('error' in gate) return gate.error;

  const res = NextResponse.json({ ok: true, persona: { kind: 'self' } });
  res.cookies.set(HUB_PERSONA_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
