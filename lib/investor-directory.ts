import seed from '@/data/investor-data.json';

export type InvestorChannel = 'non-delegated' | 'broker';

export type PortalStatus = 'supplied' | 'missing' | 'mapping-to-confirm';

export type RankedPartner = {
  id: string;
  company_key: string;
  channel: InvestorChannel;
  rank: number;
  name: string;
  internal_name: string | null;
  account_executive: string | null;
  official_logo: string | null;
  programs: string[] | null;
  portal_url: string | null;
  portal_label: string | null;
  portal_status: PortalStatus;
};

export type AdditionalPortalReference = {
  name: string;
  portal_url: string;
  channel: null;
  rank: null;
  official_logo?: string | null;
};

export const INVESTOR_FHA_POLICY = seed.policy;
export const INVESTOR_DIRECTORY_NOTE = seed.note;

export const rankedPartners = seed.ranked_partners as RankedPartner[];
export const additionalPortalReferences = seed.additional_portal_references as AdditionalPortalReference[];

export const nonDelegatedPartners = rankedPartners.filter((p) => p.channel === 'non-delegated');
export const brokerPartners = rankedPartners.filter((p) => p.channel === 'broker');

export function partnerInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

export function isFeaturedNonDelegated(partner: RankedPartner): boolean {
  return partner.channel === 'non-delegated' && partner.rank <= 3;
}

export function partnerSearchHaystack(partner: RankedPartner): string {
  return [
    partner.name,
    partner.internal_name,
    partner.account_executive,
    ...(partner.programs ?? []),
  ]
    .filter((value): value is string => Boolean(value))
    .join(' ')
    .toLowerCase();
}

export function filterRankedPartners(query: string, partners = rankedPartners): RankedPartner[] {
  const q = query.trim().toLowerCase();
  if (!q) return partners;
  return partners.filter((partner) => partnerSearchHaystack(partner).includes(q));
}

export function otherChannelPartner(partner: RankedPartner): RankedPartner | undefined {
  return rankedPartners.find((item) => item.company_key === partner.company_key && item.channel !== partner.channel);
}

export function findPartnerById(id: string): RankedPartner | undefined {
  return rankedPartners.find((partner) => partner.id === id);
}

export function isSafeHttpsUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function channelLabel(channel: InvestorChannel): string {
  return channel === 'non-delegated' ? 'Non-delegated partner' : 'Broker partner';
}

export function channelProgramsLabel(channel: InvestorChannel): string {
  return channel === 'non-delegated' ? 'Non-delegated programs' : 'Broker programs';
}
