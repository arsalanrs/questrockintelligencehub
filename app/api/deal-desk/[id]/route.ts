import { NextResponse } from 'next/server';
import { currentOfficer } from '@/lib/deal-desk-api';
import {
  DEAL_DESK_SELECT,
  DEAL_DESK_STATUS_LABEL,
  DEAL_DESK_TRACK_LABEL,
  canManageDealDesk,
  isDealDeskStatus,
  isDealDeskTrack,
  toDealDeskRequest,
  zapierRequestFields,
  type DealDeskRow,
} from '@/lib/deal-desk';
import { buildDealDeskChangePayload, notifyZapierDealDeskOnce } from '@/lib/zapier/notify-deal-desk';

type RouteContext = { params: { id: string } };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { user, role, supabase } = await currentOfficer();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  if (!canManageDealDesk(user.email, role)) {
    return NextResponse.json({ error: 'You cannot update Deal Desk status or track.' }, { status: 403 });
  }

  let body: { status?: string; track?: string };
  try {
    body = (await request.json()) as { status?: string; track?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const patch: { status?: string; track?: string } = {};
  if (body.status !== undefined) {
    const status = String(body.status);
    if (!isDealDeskStatus(status)) {
      return NextResponse.json({ error: 'Status must be Received, In Review, or Resolved.' }, { status: 400 });
    }
    patch.status = status;
  }
  if (body.track !== undefined) {
    const track = String(body.track);
    if (!isDealDeskTrack(track)) {
      return NextResponse.json({ error: 'Track must be Express or Strategy.' }, { status: 400 });
    }
    patch.track = track;
  }
  if (!patch.status && !patch.track) {
    return NextResponse.json({ error: 'Status or track is required.' }, { status: 400 });
  }

  const { data: before } = await supabase
    .from('deal_desk_requests')
    .select(DEAL_DESK_SELECT)
    .eq('id', params.id)
    .maybeSingle();
  if (!before) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });

  const { data, error } = await supabase
    .from('deal_desk_requests')
    .update(patch)
    .eq('id', params.id)
    .select(DEAL_DESK_SELECT)
    .maybeSingle();

  if (error) {
    console.error('[deal-desk] update failed:', error.message);
    return NextResponse.json({ error: 'Could not update the request.' }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });

  const saved = toDealDeskRequest(data as DealDeskRow);
  const previous = toDealDeskRequest(before as DealDeskRow);

  if (patch.status && previous.status !== saved.status) {
    const zap = await notifyZapierDealDeskOnce(
      buildDealDeskChangePayload({
        ...zapierRequestFields(saved),
        event: 'deal_desk.status_changed',
        changeLabel: `Deal Desk status is now ${DEAL_DESK_STATUS_LABEL[saved.status]}.`,
      })
    );
    if (!zap.sent) console.warn('[deal-desk] status email not sent:', 'reason' in zap ? zap.reason : zap.error);
  }
  if (patch.track && previous.track !== saved.track) {
    const zap = await notifyZapierDealDeskOnce(
      buildDealDeskChangePayload({
        ...zapierRequestFields(saved),
        event: 'deal_desk.track_changed',
        changeLabel: `Deal Desk moved this request to ${DEAL_DESK_TRACK_LABEL[saved.track]}.`,
      })
    );
    if (!zap.sent) console.warn('[deal-desk] track email not sent:', 'reason' in zap ? zap.reason : zap.error);
  }

  return NextResponse.json({ request: saved });
}
