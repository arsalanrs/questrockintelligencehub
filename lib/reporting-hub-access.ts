/** Reporting hub — Call Tracker + Email Campaign Tracker (Ray, Nikk, Arsalan). */
export const REPORTING_HUB_DEFAULT_EMAILS = [
  'arashid@questrock.com',
  'nikksmith@questrock.com',
  'rayconway@questrock.com',
] as const;

export function getReportingHubAllowedEmails(): Set<string> {
  const fromEnv =
    process.env.REPORTING_HUB_ALLOWED_EMAILS?.trim() ||
    process.env.CALL_TRACKER_ALLOWED_EMAILS?.trim();

  const list = fromEnv
    ? fromEnv.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
    : REPORTING_HUB_DEFAULT_EMAILS.map((e) => e.toLowerCase());

  return new Set(list);
}

export function canAccessReportingHub(email: string | undefined | null): boolean {
  if (!email) return false;
  return getReportingHubAllowedEmails().has(email.trim().toLowerCase());
}