import type { HubPersonaKind } from '@/lib/hub-persona';

/** Preview viewers only. Not the full executive list. */
const UNIVERSITY_VIEWER_EMAILS = [
  'arashid@questrock.com',
  'nikksmith@questrock.com',
  'rayconway@questrock.com',
  'rconway@questrock.com',
] as const;

const UNIVERSITY_VIEWERS = new Set<string>(UNIVERSITY_VIEWER_EMAILS);

export function canAccessUniversity(
  _role: string | null | undefined,
  email: string | null | undefined,
  personaKind?: HubPersonaKind | string | null,
): boolean {
  if (personaKind && personaKind !== 'self' && personaKind !== 'executive') {
    return false;
  }
  if (!email) return false;
  return UNIVERSITY_VIEWERS.has(email.trim().toLowerCase());
}
