import {
  canAccessReportingHub,
  getReportingHubAllowedEmails,
} from './reporting-hub-access';

/** Call Tracker shares the reporting hub allowlist (Ray, Nikk, Arsalan). */
export function getCallTrackerAllowedEmails(): Set<string> {
  return getReportingHubAllowedEmails();
}

export function canAccessCallTracker(email: string | undefined | null): boolean {
  return canAccessReportingHub(email);
}