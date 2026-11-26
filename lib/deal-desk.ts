import { isExecutiveAdmin } from '@/lib/executive-access';

export const DEAL_DESK_ACK =
  'Your Deal Desk request has been received and added to the queue. Our team will review your scenario and be in touch.';

export const DEAL_DESK_STATUSES = ['received', 'in_review', 'resolved'] as const;
export type DealDeskStatus = (typeof DEAL_DESK_STATUSES)[number];
export const DEAL_DESK_STATUS_LABEL: Record<DealDeskStatus, string> = {
  received: 'Received',
  in_review: 'In Review',
  resolved: 'Resolved',
};

export const DEAL_DESK_TRACKS = ['express', 'strategy'] as const;
export type DealDeskTrack = (typeof DEAL_DESK_TRACKS)[number];
export const DEAL_DESK_TRACK_LABEL: Record<DealDeskTrack, string> = {
  express: 'Express Track',
  strategy: 'Strategy Track',
};
export const DEAL_DESK_TRACK_TURN_TIME: Record<DealDeskTrack, string> = {
  express: '2–4 hours',
  strategy: '24 hour',
};

export const DEAL_DESK_REASONS = ['new_deal_scenario', 'second_voice_pitch', 'cd_pitch'] as const;
export type DealDeskReason = (typeof DEAL_DESK_REASONS)[number];
export const DEAL_DESK_REASON_LABEL: Record<DealDeskReason, string> = {
  new_deal_scenario: 'New Deal Scenario',
  second_voice_pitch: 'Second Voice Pitch',
  cd_pitch: 'CD Pitch',
};

export function isDealDeskReason(value: string): value is DealDeskReason {
  return (DEAL_DESK_REASONS as readonly string[]).includes(value);
}

const EASTERN_FORMAT: Intl.DateTimeFormatOptions = {
  timeZone: 'America/New_York',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZoneName: 'short',
};

/** Example: Oct 15, 2026, 1:10 PM EDT */
export function formatDealDeskEastern(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', EASTERN_FORMAT).format(date);
}

const DEFAULT_RECIPIENTS = [
  { name: 'Nikk Smith', email: 'nikksmith@questrock.com' },
  { name: 'Ray Conway', email: 'rayconway@questrock.com' },
] as const;

const RECIPIENT_NAMES: Record<string, string> = {
  'nikksmith@questrock.com': 'Nikk Smith',
  'rayconway@questrock.com': 'Ray Conway',
  'rconway@questrock.com': 'Ray Conway',
};

export type DealDeskRecipient = { name: string; email: string };

export type DealDeskComment = {
  id: string;
  authorUserId: string | null;
  authorName: string;
  authorEmail: string;
  body: string;
  createdAt: string;
  updatedAt: string | null;
};

export type DealDeskRequest = {
  id: string;
  borrowerName: string;
  lendingpadLoanNumber: string | null;
  lendingpadUrl: string | null;
  shapeId: string | null;
  shapeUrl: string | null;
  loanIdentifier: string;
  reason: DealDeskReason;
  requestDetails: string;
  submittedByUserId: string | null;
  submittedByName: string;
  submittedByEmail: string;
  status: DealDeskStatus;
  track: DealDeskTrack;
  createdAt: string;
  updatedAt: string;
  comments: DealDeskComment[];
  unreadCount: number;
};

export type DealDeskRow = {
  id: string;
  borrower_name: string;
  lendingpad_loan_number?: string | null;
  shape_id?: string | null;
  loan_identifier: string;
  reason?: string | null;
  request_details: string;
  submitted_by_user_id?: string | null;
  submitted_by_name: string;
  submitted_by_email: string;
  status: string;
  track?: string | null;
  created_at: string;
  updated_at: string;
};

export type DealDeskCommentRow = {
  id: string;
  request_id: string;
  author_user_id: string | null;
  author_name: string;
  author_email: string;
  body: string;
  created_at: string;
  updated_at?: string | null;
};

const MANAGER_ROLES = new Set(['executive', 'admin', 'manager']);

export function isDealDeskStatus(value: string): value is DealDeskStatus {
  return (DEAL_DESK_STATUSES as readonly string[]).includes(value);
}

export function isDealDeskTrack(value: string): value is DealDeskTrack {
  return (DEAL_DESK_TRACKS as readonly string[]).includes(value);
}

export function canManageDealDesk(email: string | null | undefined, role: string | null | undefined) {
  if (isExecutiveAdmin(email)) return true;
  return Boolean(role && MANAGER_ROLES.has(role));
}

export function dealDeskRecipients(): DealDeskRecipient[] {
  const fromEnv = process.env.DEAL_DESK_NOTIFY_EMAILS?.trim();
  if (!fromEnv) return DEFAULT_RECIPIENTS.map((recipient) => ({ ...recipient }));

  const parsed = fromEnv
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .map((email) => ({
      email,
      name: RECIPIENT_NAMES[email] ?? email,
    }));

  return parsed.length ? parsed : DEFAULT_RECIPIENTS.map((recipient) => ({ ...recipient }));
}

export function shapeLeadUrl(shapeId: string | null | undefined): string | null {
  const id = String(shapeId ?? '').trim();
  if (!id) return null;
  return `https://secure.setshape.com/prospects/${encodeURIComponent(id)}/edit`;
}

export function lendingPadLoanUrl(loanNumber: string | null | undefined): string | null {
  const id = String(loanNumber ?? '').trim();
  if (!id) return null;
  return `https://app.lendingpad.com/loans/${encodeURIComponent(id)}`;
}

export function loanIdentifierFromParts(lendingpadLoanNumber: string, shapeId: string) {
  return [lendingpadLoanNumber, shapeId].filter(Boolean).join(' · ');
}

export function toDealDeskComment(row: DealDeskCommentRow): DealDeskComment {
  return {
    id: row.id,
    authorUserId: row.author_user_id,
    authorName: row.author_name,
    authorEmail: row.author_email,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? null,
  };
}

export function toDealDeskRequest(
  row: DealDeskRow,
  comments: DealDeskComment[] = [],
  unreadCount = 0
): DealDeskRequest {
  const status = isDealDeskStatus(row.status) ? row.status : 'received';
  const track = isDealDeskTrack(String(row.track ?? '')) ? (row.track as DealDeskTrack) : 'express';
  const lendingpadLoanNumber = row.lendingpad_loan_number?.trim() || null;
  const shapeId = row.shape_id?.trim() || null;
  const reasonRaw = String(row.reason ?? 'new_deal_scenario');
  const reason = isDealDeskReason(reasonRaw) ? reasonRaw : 'new_deal_scenario';
  return {
    id: row.id,
    borrowerName: row.borrower_name,
    lendingpadLoanNumber,
    lendingpadUrl: lendingPadLoanUrl(lendingpadLoanNumber),
    shapeId,
    shapeUrl: shapeLeadUrl(shapeId),
    loanIdentifier: row.loan_identifier || loanIdentifierFromParts(lendingpadLoanNumber ?? '', shapeId ?? ''),
    reason,
    requestDetails: row.request_details,
    submittedByUserId: row.submitted_by_user_id ?? null,
    submittedByName: row.submitted_by_name,
    submittedByEmail: row.submitted_by_email,
    status,
    track,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    comments,
    unreadCount,
  };
}

export const DEAL_DESK_SELECT =
  'id, borrower_name, lendingpad_loan_number, shape_id, loan_identifier, reason, request_details, submitted_by_user_id, submitted_by_name, submitted_by_email, status, track, created_at, updated_at';

export function zapierRequestFields(request: DealDeskRequest) {
  return {
    requestId: request.id,
    submittedAt: request.createdAt,
    borrowerName: request.borrowerName,
    lendingpadLoanNumber: request.lendingpadLoanNumber,
    shapeId: request.shapeId,
    loanIdentifier: request.loanIdentifier,
    reason: request.reason,
    requestDetails: request.requestDetails,
    submittedByName: request.submittedByName,
    submittedByEmail: request.submittedByEmail,
    track: request.track,
    status: request.status,
  };
}

export function unreadCommentCount(
  comments: DealDeskComment[],
  userId: string,
  lastReadAt: string | null | undefined
) {
  const cutoff = lastReadAt ? new Date(lastReadAt).getTime() : 0;
  return comments.filter((comment) => {
    if (comment.authorUserId === userId) return false;
    return new Date(comment.createdAt).getTime() > cutoff;
  }).length;
}
