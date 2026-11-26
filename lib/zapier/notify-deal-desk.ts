import type { DealDeskRecipient, DealDeskReason, DealDeskStatus, DealDeskTrack } from '@/lib/deal-desk';
import {
  DEAL_DESK_ACK,
  DEAL_DESK_REASON_LABEL,
  DEAL_DESK_STATUS_LABEL,
  DEAL_DESK_TRACK_LABEL,
  DEAL_DESK_TRACK_TURN_TIME,
  formatDealDeskEastern,
  lendingPadLoanUrl,
  shapeLeadUrl,
} from '@/lib/deal-desk';

export type DealDeskZapierPayload = {
  event:
    | 'deal_desk.request_submitted'
    | 'deal_desk.acknowledgement'
    | 'deal_desk.comment'
    | 'deal_desk.status_changed'
    | 'deal_desk.track_changed';
  to: string;
  toName: string;
  subject: string;
  body: string;
  html: string;
  requestId: string;
  submittedAt: string;
  borrowerName: string;
  lendingpadLoanNumber: string;
  lendingpadUrl: string;
  shapeId: string;
  shapeUrl: string;
  loanIdentifier: string;
  requestDetails: string;
  requestingLoanOfficer: string;
  requestingLoanOfficerEmail: string;
  track: string;
  status: string;
};

export type ZapierNotifyResult =
  | { sent: true; status: number; attempts: number }
  | { sent: false; skipped: true; reason: string }
  | { sent: false; error: string; attempts: number };

const DEFAULT_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/12042550/415ypx8/';
const DEFAULT_MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 1000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type RequestFields = {
  requestId: string;
  submittedAt: string;
  borrowerName: string;
  lendingpadLoanNumber?: string | null;
  shapeId?: string | null;
  loanIdentifier: string;
  reason: DealDeskReason;
  requestDetails: string;
  submittedByName: string;
  submittedByEmail: string;
  track: DealDeskTrack;
  status: DealDeskStatus;
};

function identifierLines(input: RequestFields) {
  const lpUrl = lendingPadLoanUrl(input.lendingpadLoanNumber);
  const shapeUrl = shapeLeadUrl(input.shapeId);
  const lines = [
    `Borrower: ${input.borrowerName}`,
    `Reason: ${DEAL_DESK_REASON_LABEL[input.reason]}`,
    `Track: ${DEAL_DESK_TRACK_LABEL[input.track]} (${DEAL_DESK_TRACK_TURN_TIME[input.track]})`,
    `Submitted: ${formatDealDeskEastern(input.submittedAt)}`,
  ];
  if (input.lendingpadLoanNumber) {
    lines.push(
      lpUrl
        ? `LendingPad loan number: ${input.lendingpadLoanNumber} (${lpUrl})`
        : `LendingPad loan number: ${input.lendingpadLoanNumber}`
    );
  }
  if (input.shapeId) {
    lines.push(shapeUrl ? `Shape ID: ${input.shapeId} (${shapeUrl})` : `Shape ID: ${input.shapeId}`);
  }
  if (!input.lendingpadLoanNumber && !input.shapeId) {
    lines.push(`Loan number or Shape ID: ${input.loanIdentifier}`);
  }
  return lines;
}

function linkedValue(label: string, value: string, href: string | null) {
  if (!href) return `<strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}`;
  return `<strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(href)}">${escapeHtml(value)}</a>`;
}

function identifierHtml(input: RequestFields) {
  const rows = [
    `<strong>Borrower:</strong> ${escapeHtml(input.borrowerName)}`,
    `<strong>Reason:</strong> ${escapeHtml(DEAL_DESK_REASON_LABEL[input.reason])}`,
    `<strong>Track:</strong> ${escapeHtml(`${DEAL_DESK_TRACK_LABEL[input.track]} (${DEAL_DESK_TRACK_TURN_TIME[input.track]})`)}`,
    `<strong>Submitted:</strong> ${escapeHtml(formatDealDeskEastern(input.submittedAt))}`,
  ];
  if (input.lendingpadLoanNumber) {
    rows.push(linkedValue('LendingPad loan number', input.lendingpadLoanNumber, lendingPadLoanUrl(input.lendingpadLoanNumber)));
  }
  if (input.shapeId) {
    rows.push(linkedValue('Shape ID', input.shapeId, shapeLeadUrl(input.shapeId)));
  }
  if (!input.lendingpadLoanNumber && !input.shapeId) {
    rows.push(`<strong>Loan number or Shape ID:</strong> ${escapeHtml(input.loanIdentifier)}`);
  }
  return rows.join('<br />');
}

function requestCore(input: RequestFields, extra: Partial<DealDeskZapierPayload>): DealDeskZapierPayload {
  return {
    event: 'deal_desk.request_submitted',
    to: '',
    toName: '',
    subject: '',
    body: '',
    html: '',
    requestId: input.requestId,
    submittedAt: formatDealDeskEastern(input.submittedAt),
    borrowerName: input.borrowerName,
    lendingpadLoanNumber: input.lendingpadLoanNumber ?? '',
    lendingpadUrl: lendingPadLoanUrl(input.lendingpadLoanNumber) ?? '',
    shapeId: input.shapeId ?? '',
    shapeUrl: shapeLeadUrl(input.shapeId) ?? '',
    loanIdentifier: input.loanIdentifier,
    requestDetails: input.requestDetails,
    requestingLoanOfficer: input.submittedByName,
    requestingLoanOfficerEmail: input.submittedByEmail,
    track: DEAL_DESK_TRACK_LABEL[input.track],
    status: DEAL_DESK_STATUS_LABEL[input.status],
    ...extra,
  };
}

export function buildDealDeskZapierPayload(
  input: RequestFields & { recipients: DealDeskRecipient[] }
): DealDeskZapierPayload {
  const subject = `Deal Desk request — ${input.borrowerName} — ${input.loanIdentifier}`;
  const intro =
    'A new loan scenario was just submitted to the Deal Desk. Review the details below and follow up with the loan officer within the turnaround time for the selected track.';
  const text = [
    intro,
    '',
    ...identifierLines(input),
    `Requesting loan officer: ${input.submittedByName} <${input.submittedByEmail}>`,
    `Status: ${DEAL_DESK_STATUS_LABEL[input.status]}`,
    '',
    'What they need help with:',
    input.requestDetails,
  ].join('\n');
  const html = `
    <p>${escapeHtml(intro)}</p>
    <p>
      ${identifierHtml(input)}<br />
      <strong>Requesting loan officer:</strong> ${escapeHtml(input.submittedByName)}
      &lt;${escapeHtml(input.submittedByEmail)}&gt;<br />
      <strong>Status:</strong> ${escapeHtml(DEAL_DESK_STATUS_LABEL[input.status])}
    </p>
    <p><strong>What they need help with:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(input.requestDetails)}</p>
  `.trim();

  return requestCore(input, {
    event: 'deal_desk.request_submitted',
    to: input.recipients.map((recipient) => recipient.email).join(', '),
    toName: input.recipients.map((recipient) => recipient.name).join(', '),
    subject,
    body: text,
    html,
  });
}

export function buildDealDeskAcknowledgementPayload(payload: DealDeskZapierPayload): DealDeskZapierPayload {
  const subject = 'Your Deal Desk request has been received';
  const text = [
    DEAL_DESK_ACK,
    '',
    `Borrower: ${payload.borrowerName}`,
    `Track: ${payload.track}`,
    payload.lendingpadLoanNumber
      ? payload.lendingpadUrl
        ? `LendingPad loan number: ${payload.lendingpadLoanNumber} (${payload.lendingpadUrl})`
        : `LendingPad loan number: ${payload.lendingpadLoanNumber}`
      : null,
    payload.shapeId
      ? payload.shapeUrl
        ? `Shape ID: ${payload.shapeId} (${payload.shapeUrl})`
        : `Shape ID: ${payload.shapeId}`
      : null,
    `Submitted: ${payload.submittedAt}`,
    `Status: ${payload.status}`,
    '',
    'What you sent:',
    payload.requestDetails,
  ]
    .filter((line) => line !== null)
    .join('\n');
  const html = `
    <p>${escapeHtml(DEAL_DESK_ACK)}</p>
    <p>
      <strong>Borrower:</strong> ${escapeHtml(payload.borrowerName)}<br />
      <strong>Track:</strong> ${escapeHtml(payload.track)}<br />
      ${payload.lendingpadLoanNumber ? `${linkedValue('LendingPad loan number', payload.lendingpadLoanNumber, payload.lendingpadUrl || null)}<br />` : ''}
      ${payload.shapeId ? `${linkedValue('Shape ID', payload.shapeId, payload.shapeUrl || null)}<br />` : ''}
      <strong>Submitted:</strong> ${escapeHtml(payload.submittedAt)}<br />
      <strong>Status:</strong> ${escapeHtml(payload.status)}
    </p>
    <p><strong>What you sent:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(payload.requestDetails)}</p>
  `.trim();

  return {
    ...payload,
    event: 'deal_desk.acknowledgement',
    to: payload.requestingLoanOfficerEmail,
    toName: payload.requestingLoanOfficer,
    subject,
    body: text,
    html,
  };
}

export function buildDealDeskCommentPayload(input: RequestFields & {
  commentBody: string;
  commenterName: string;
  to: string;
  toName: string;
}): DealDeskZapierPayload {
  const subject = `Deal Desk comment — ${input.borrowerName} — ${input.loanIdentifier}`;
  const text = [
    `${input.commenterName} commented on a Deal Desk request.`,
    '',
    ...identifierLines(input),
    `Requesting loan officer: ${input.submittedByName} <${input.submittedByEmail}>`,
    `Status: ${DEAL_DESK_STATUS_LABEL[input.status]}`,
    '',
    'Comment:',
    input.commentBody,
  ].join('\n');
  const html = `
    <p>${escapeHtml(input.commenterName)} commented on a Deal Desk request.</p>
    <p>
      ${identifierHtml(input)}<br />
      <strong>Requesting loan officer:</strong> ${escapeHtml(input.submittedByName)}
      &lt;${escapeHtml(input.submittedByEmail)}&gt;<br />
      <strong>Status:</strong> ${escapeHtml(DEAL_DESK_STATUS_LABEL[input.status])}
    </p>
    <p><strong>Comment:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(input.commentBody)}</p>
  `.trim();

  return requestCore(input, {
    event: 'deal_desk.comment',
    to: input.to,
    toName: input.toName,
    subject,
    body: text,
    html,
  });
}

export function buildDealDeskChangePayload(input: RequestFields & {
  changeLabel: string;
  event: 'deal_desk.status_changed' | 'deal_desk.track_changed';
}): DealDeskZapierPayload {
  const subject = `Deal Desk update — ${input.borrowerName} — ${input.loanIdentifier}`;
  const text = [
    input.changeLabel,
    '',
    ...identifierLines(input),
    `Status: ${DEAL_DESK_STATUS_LABEL[input.status]}`,
  ].join('\n');
  const html = `
    <p>${escapeHtml(input.changeLabel)}</p>
    <p>
      ${identifierHtml(input)}<br />
      <strong>Status:</strong> ${escapeHtml(DEAL_DESK_STATUS_LABEL[input.status])}
    </p>
  `.trim();

  return requestCore(input, {
    event: input.event,
    to: input.submittedByEmail,
    toName: input.submittedByName,
    subject,
    body: text,
    html,
  });
}

async function postOnce(webhookUrl: string, payload: DealDeskZapierPayload) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const secret = process.env.ZAPIER_WEBHOOK_SECRET?.trim();
  if (secret) headers['X-QuestRock-Webhook-Secret'] = secret;

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const body = await res.text().catch(() => res.statusText);
  return { ok: res.ok, status: res.status, body };
}

export async function notifyZapierDealDeskOnce(
  payload: DealDeskZapierPayload,
  options?: { maxAttempts?: number }
): Promise<ZapierNotifyResult> {
  const webhookUrl = process.env.ZAPIER_DEAL_DESK_WEBHOOK_URL?.trim() || DEFAULT_WEBHOOK_URL;
  return postWithRetry(webhookUrl, payload, options?.maxAttempts);
}

export async function notifyZapierDealDesk(
  payload: DealDeskZapierPayload,
  options?: { maxAttempts?: number }
): Promise<ZapierNotifyResult> {
  const webhookUrl = process.env.ZAPIER_DEAL_DESK_WEBHOOK_URL?.trim() || DEFAULT_WEBHOOK_URL;
  const dealDesk = await postWithRetry(webhookUrl, payload, options?.maxAttempts);
  const acknowledgement = await postWithRetry(
    webhookUrl,
    buildDealDeskAcknowledgementPayload(payload),
    options?.maxAttempts
  );
  if (acknowledgement.sent) return acknowledgement;
  return dealDesk;
}

async function postWithRetry(
  webhookUrl: string,
  payload: DealDeskZapierPayload,
  maxAttempts = DEFAULT_MAX_ATTEMPTS
): Promise<ZapierNotifyResult> {
  let lastError = 'Unknown error';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await postOnce(webhookUrl, payload);
      if (result.ok) return { sent: true, status: result.status, attempts: attempt };

      lastError = `Zapier webhook ${result.status}: ${result.body}`;
      const retryable = result.status === 429 || result.status >= 500;
      if (!retryable || attempt === maxAttempts) {
        console.error('[zapier/deal-desk] webhook error:', lastError);
        return { sent: false, error: lastError, attempts: attempt };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt === maxAttempts) {
        console.error('[zapier/deal-desk] fetch failed:', lastError);
        return { sent: false, error: lastError, attempts: attempt };
      }
    }

    await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));
  }

  return { sent: false, error: lastError, attempts: maxAttempts };
}
