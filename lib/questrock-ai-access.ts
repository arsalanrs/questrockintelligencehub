/** Staff copilot (Addy / Emily) — limited rollout. */
const QUESTROCK_AI_EMAILS = new Set([
  'arashid@questrock.com',
  'nikksmith@questrock.com',
  'rayconway@questrock.com',
  'rconway@questrock.com',
]);

export function canAccessQuestRockAI(email: string | undefined | null): boolean {
  if (!email) return false;
  return QUESTROCK_AI_EMAILS.has(email.trim().toLowerCase());
}
