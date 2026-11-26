import { isExecutiveAdmin } from './executive-access';

const OPS_ROLES = new Set(['executive', 'admin', 'manager', 'loan_officer', 'processor']);

/** Processors + leadership — can open Investor Hub ops and view all applicants. */
const INVESTOR_HUB_OPS_EMAILS = new Set([
  'arashid@questrock.com',
  'nikksmith@questrock.com',
  'jfriday@questrock.com',
  'bastianjohnston@questrock.com',
  'bmedley@questrock.com',
  'rayconway@questrock.com',
  'rconway@questrock.com',
  'krockey@questrock.com',
  'sam@questrock.com',
  'gbethea@questrock.com',
  'gregory.bethea@questrock.com',
  'gregorybethea@questrock.com',
  'gbetheajr@questrock.com',
]);

export function canAccessInvestorHubOps(
  role: string | null | undefined,
  email: string | undefined | null,
): boolean {
  if (email && INVESTOR_HUB_OPS_EMAILS.has(email.trim().toLowerCase())) return true;
  if (role && OPS_ROLES.has(role)) return true;
  return isExecutiveAdmin(email);
}

/** Email → LO apply slug for personal referral links on the Hub card. */
export const LO_APPLY_SLUG_BY_EMAIL: Record<string, string> = {
  'tchisholm@questrock.com': 'tashawna-chisholm',
  'tjohnson@questrock.com': 'tyler-johnson',
  'bastianjohnston@questrock.com': 'bastian-johnston',
  'nikksmith@questrock.com': 'nikk-smith',
  'rayconway@questrock.com': 'ray-conway',
  'rconway@questrock.com': 'ray-conway',
  'gbethea@questrock.com': 'gregory-bethea-jr',
  'zdavis@questrock.com': 'zachary-davis',
  'jfriday@questrock.com': 'jason-friday',
  'vromano@questrock.com': 'vanessa-romano',
};

export function investorHubApplyUrlForEmail(email: string | undefined | null): string {
  const base = 'https://qrinvestorhub.vercel.app/investor-hub/apply';
  if (!email) return base;
  const slug = LO_APPLY_SLUG_BY_EMAIL[email.trim().toLowerCase()];
  return slug ? `${base}?lo=${slug}` : base;
}

export type InvestorHubLoRosterEntry = {
  email: string;
  slug: string;
  fullName: string;
};

/** LOs with personal Investor Hub apply slugs — used for preview-as-LO and apply links. */
export function getInvestorHubLoRoster(): InvestorHubLoRosterEntry[] {
  return Object.entries(LO_APPLY_SLUG_BY_EMAIL)
    .map(([email, slug]) => ({
      email,
      slug,
      fullName: slug
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
    }))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}
