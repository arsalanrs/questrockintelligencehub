import { getInvestorHubLoRoster } from '@/lib/investor-hub-access';

/** Only these Hub accounts may use View as / persona preview. */
const HUB_PERSONA_PREVIEW_EMAILS = new Set([
  'nikksmith@questrock.com',
  'arashid@questrock.com',
]);

export const HUB_PERSONA_COOKIE = 'qr_hub_persona';

export type HubPersonaKind = 'self' | 'loan_officer' | 'branch_builder' | 'executive' | 'lo';

export type HubPersona = {
  kind: HubPersonaKind;
  /** Required when kind is `lo`. */
  loEmail?: string;
};

export type ResolvedHubPersona = {
  kind: HubPersonaKind;
  label: string;
  loEmail?: string;
};

const DEFAULT_GENERIC_LO_EMAIL = 'tjohnson@questrock.com';

export function canUseHubPersonaPreview(signedInEmail: string | undefined | null): boolean {
  if (!signedInEmail) return false;
  return HUB_PERSONA_PREVIEW_EMAILS.has(signedInEmail.trim().toLowerCase());
}

export function parseHubPersonaCookie(raw: string | undefined | null): HubPersona | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.trim())) as HubPersona;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.kind === 'self') return { kind: 'self' };
    if (parsed.kind === 'loan_officer') return { kind: 'loan_officer' };
    if (parsed.kind === 'branch_builder') return { kind: 'branch_builder' };
    if (parsed.kind === 'executive') return { kind: 'executive' };
    if (parsed.kind === 'lo' && parsed.loEmail?.trim()) {
      return { kind: 'lo', loEmail: parsed.loEmail.trim().toLowerCase() };
    }
    return null;
  } catch {
    return null;
  }
}

export function serializeHubPersona(persona: HubPersona): string {
  return encodeURIComponent(JSON.stringify(persona));
}

function slugToDisplayName(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function resolveHubPersona(persona: HubPersona | null): ResolvedHubPersona {
  if (!persona || persona.kind === 'self') {
    return { kind: 'self', label: 'My account' };
  }
  if (persona.kind === 'loan_officer') {
    return { kind: 'loan_officer', label: 'Loan Officer (generic)' };
  }
  if (persona.kind === 'branch_builder') {
    return { kind: 'branch_builder', label: 'Branch Builder' };
  }
  if (persona.kind === 'executive') {
    return { kind: 'executive', label: 'Executive' };
  }
  const email = persona.loEmail?.trim().toLowerCase() ?? '';
  const roster = getInvestorHubLoRoster();
  const match = roster.find((entry) => entry.email === email);
  const label = match?.fullName ?? slugToDisplayName(match?.slug ?? 'loan-officer');
  return { kind: 'lo', label: `${label} (LO)`, loEmail: email };
}

export type HubViewerIdentity = {
  email: string;
  name: string;
  role: string;
};

/** Map a preview persona to the email/role the Hub should treat as signed-in for visibility. */
export function applyHubPersona(
  real: HubViewerIdentity,
  persona: HubPersona | null,
): HubViewerIdentity {
  const resolved = resolveHubPersona(persona);
  if (resolved.kind === 'self') return real;

  if (resolved.kind === 'branch_builder') {
    return { ...real, role: 'manager' };
  }

  if (resolved.kind === 'executive') {
    return { ...real, role: 'executive' };
  }

  if (resolved.kind === 'loan_officer') {
    const roster = getInvestorHubLoRoster();
    const sample =
      roster.find((entry) => entry.email === DEFAULT_GENERIC_LO_EMAIL) ?? roster[0];
    if (sample) {
      return {
        email: sample.email,
        name: sample.fullName,
        role: 'loan_officer',
      };
    }
    return { ...real, role: 'loan_officer' };
  }

  if (resolved.kind === 'lo' && resolved.loEmail) {
    const roster = getInvestorHubLoRoster();
    const match = roster.find((entry) => entry.email === resolved.loEmail);
    return {
      email: resolved.loEmail,
      name: match?.fullName ?? real.name,
      role: 'loan_officer',
    };
  }

  return real;
}

export function hubPersonaFromForm(as: string | null, loEmail: string | null): HubPersona | null {
  const key = (as ?? '').trim().toLowerCase();
  if (!key || key === 'self') return { kind: 'self' };
  if (key === 'loan_officer') return { kind: 'loan_officer' };
  if (key === 'branch_builder' || key === 'manager') return { kind: 'branch_builder' };
  if (key === 'executive') return { kind: 'executive' };
  if (key === 'lo' && loEmail?.trim()) return { kind: 'lo', loEmail: loEmail.trim().toLowerCase() };
  return null;
}
