import { cookies } from 'next/headers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  applyHubPersona,
  canUseHubPersonaPreview,
  HUB_PERSONA_COOKIE,
  parseHubPersonaCookie,
  resolveHubPersona,
  type HubPersona,
  type ResolvedHubPersona,
} from '@/lib/hub-persona';
import { getInvestorHubLoRoster } from '@/lib/investor-hub-access';

export type HubViewerContext = {
  authUserId: string | null;
  authEmail: string | null;
  /** Identity used for tiles, nav, and SSO gate checks — may reflect an active preview persona. */
  viewerEmail: string | null;
  viewerName: string | null;
  viewerRole: string | null;
  persona: HubPersona | null;
  resolvedPersona: ResolvedHubPersona;
  previewActive: boolean;
  canPersonaPreview: boolean;
  loRoster: ReturnType<typeof getInvestorHubLoRoster>;
};

export async function getHubViewerContext(): Promise<HubViewerContext> {
  const empty: HubViewerContext = {
    authUserId: null,
    authEmail: null,
    viewerEmail: null,
    viewerName: null,
    viewerRole: null,
    persona: null,
    resolvedPersona: { kind: 'self', label: 'My account' },
    previewActive: false,
    canPersonaPreview: false,
    loRoster: getInvestorHubLoRoster(),
  };

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return empty;

    const authEmail = user.email ?? null;
    const { data: profile } = await supabase
      .from('users')
      .select('full_name, role')
      .eq('id', user.id)
      .maybeSingle();

    const realName = profile?.full_name ?? user.email?.split('@')[0] ?? 'User';
    const realRole = profile?.role ?? 'loan_officer';
    const realEmail = authEmail ?? '';

    const cookieStore = await cookies();
    const personaRaw = cookieStore.get(HUB_PERSONA_COOKIE)?.value;
    const canPersonaPreview = canUseHubPersonaPreview(authEmail);
    const persona = canPersonaPreview ? parseHubPersonaCookie(personaRaw) : null;
    const resolvedPersona = resolveHubPersona(persona);
    const previewActive = Boolean(persona && persona.kind !== 'self');

    const effective = applyHubPersona(
      { email: realEmail, name: realName, role: realRole },
      persona,
    );

    return {
      authUserId: user.id,
      authEmail,
      viewerEmail: effective.email || null,
      viewerName: effective.name,
      viewerRole: effective.role,
      persona,
      resolvedPersona,
      previewActive,
      canPersonaPreview,
      loRoster: getInvestorHubLoRoster(),
    };
  } catch {
    return empty;
  }
}
