import { NextResponse } from 'next/server';
import { currentOfficer, loadDealDeskRequests } from '@/lib/deal-desk-api';
import {
  DEAL_DESK_ACK,
  DEAL_DESK_SELECT,
  canManageDealDesk,
  dealDeskRecipients,
  isDealDeskReason,
  isDealDeskTrack,
  loanIdentifierFromParts,
  toDealDeskRequest,
  type DealDeskRow,
} from '@/lib/deal-desk';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { buildDealDeskZapierPayload, notifyZapierDealDesk } from '@/lib/zapier/notify-deal-desk';

export async function GET() {
  const { user, role, supabase } = await currentOfficer();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  try {
    const requests = await loadDealDeskRequests(supabase, user.id);
    return NextResponse.json({
      requests,
      canManage: canManageDealDesk(user.email, role),
    });
  } catch (error) {
    console.error('[deal-desk] list failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Could not load the Deal Desk queue.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { user, name, supabase } = await currentOfficer();
  if (!user?.email) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  let body: {
    borrowerName?: string;
    lendingpadLoanNumber?: string;
    shapeId?: string;
    requestDetails?: string;
    reason?: string;
    track?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const borrowerName = String(body.borrowerName ?? '').trim();
  const lendingpadLoanNumber = String(body.lendingpadLoanNumber ?? '').trim();
  const shapeId = String(body.shapeId ?? '').trim();
  const requestDetails = String(body.requestDetails ?? '').trim();
  const reason = String(body.reason ?? '').trim();
  const track = String(body.track ?? '').trim();

  if (!borrowerName || !requestDetails) {
    return NextResponse.json({ error: 'Borrower name and request details are required.' }, { status: 400 });
  }
  if (!isDealDeskReason(reason)) {
    return NextResponse.json({ error: 'Choose a reason for the Deal Desk request.' }, { status: 400 });
  }
  if (!lendingpadLoanNumber && !shapeId) {
    return NextResponse.json({ error: 'Enter a LendingPad loan number or a Shape ID.' }, { status: 400 });
  }
  if (!isDealDeskTrack(track)) {
    return NextResponse.json({ error: 'Choose Express Track or Strategy Track.' }, { status: 400 });
  }
  if (borrowerName.length > 200 || lendingpadLoanNumber.length > 120 || shapeId.length > 120 || requestDetails.length > 8000) {
    return NextResponse.json({ error: 'One of the fields is too long.' }, { status: 400 });
  }

  const loanIdentifier = loanIdentifierFromParts(lendingpadLoanNumber, shapeId);
  const { data, error } = await supabase
    .from('deal_desk_requests')
    .insert({
      borrower_name: borrowerName,
      lendingpad_loan_number: lendingpadLoanNumber || null,
      shape_id: shapeId || null,
      loan_identifier: loanIdentifier,
      reason,
      request_details: requestDetails,
      submitted_by_user_id: user.id,
      submitted_by_name: name,
      submitted_by_email: user.email,
      status: 'received',
      track,
    })
    .select(DEAL_DESK_SELECT)
    .single();

  if (error || !data) {
    console.error('[deal-desk] insert failed:', error?.message);
    return NextResponse.json({ error: 'Could not submit the Deal Desk request.' }, { status: 500 });
  }

  const saved = toDealDeskRequest(data as DealDeskRow);
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { error: notifyError } = await admin.from('os_notifications').insert({
      user_id: user.id,
      notification_type: 'deal_desk',
      title: 'Deal Desk request received',
      body: DEAL_DESK_ACK,
      metadata: { deal_desk_request_id: saved.id },
    });
    if (notifyError) console.error('[deal-desk] notification failed:', notifyError.message);
  }

  const zap = await notifyZapierDealDesk(
    buildDealDeskZapierPayload({
      requestId: saved.id,
      submittedAt: saved.createdAt,
      borrowerName: saved.borrowerName,
      lendingpadLoanNumber: saved.lendingpadLoanNumber,
      shapeId: saved.shapeId,
      loanIdentifier: saved.loanIdentifier,
      reason: saved.reason,
      requestDetails: saved.requestDetails,
      submittedByName: saved.submittedByName,
      submittedByEmail: saved.submittedByEmail,
      track: saved.track,
      status: saved.status,
      recipients: dealDeskRecipients(),
    })
  );
  if (!zap.sent) {
    console.warn('[deal-desk] zapier not sent:', 'reason' in zap ? zap.reason : zap.error);
  }

  return NextResponse.json({
    ok: true,
    confirmation: DEAL_DESK_ACK,
    request: saved,
    emailSent: zap.sent,
  });
}
