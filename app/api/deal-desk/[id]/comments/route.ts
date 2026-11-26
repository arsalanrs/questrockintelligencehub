import { NextResponse } from 'next/server';
import { currentOfficer } from '@/lib/deal-desk-api';
import {
  DEAL_DESK_SELECT,
  canManageDealDesk,
  dealDeskRecipients,
  toDealDeskComment,
  toDealDeskRequest,
  zapierRequestFields,
  type DealDeskCommentRow,
  type DealDeskRow,
} from '@/lib/deal-desk';
import { buildDealDeskCommentPayload, notifyZapierDealDeskOnce } from '@/lib/zapier/notify-deal-desk';

type RouteContext = { params: { id: string } };

export async function POST(request: Request, { params }: RouteContext) {
  const { user, name, role, supabase } = await currentOfficer();
  if (!user?.email) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  let body: { body?: string };
  try {
    body = (await request.json()) as { body?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const commentBody = String(body.body ?? '').trim();
  if (!commentBody) return NextResponse.json({ error: 'Enter a comment.' }, { status: 400 });
  if (commentBody.length > 4000) return NextResponse.json({ error: 'Comment is too long.' }, { status: 400 });

  const { data: parent, error: parentError } = await supabase
    .from('deal_desk_requests')
    .select(DEAL_DESK_SELECT)
    .eq('id', params.id)
    .maybeSingle();
  if (parentError || !parent) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });

  const { data, error } = await supabase
    .from('deal_desk_comments')
    .insert({
      request_id: params.id,
      author_user_id: user.id,
      author_name: name,
      author_email: user.email,
      body: commentBody,
    })
    .select('id, request_id, author_user_id, author_name, author_email, body, created_at, updated_at')
    .single();

  if (error || !data) {
    console.error('[deal-desk] comment failed:', error?.message);
    return NextResponse.json({ error: 'Could not post the comment.' }, { status: 500 });
  }

  await supabase.from('deal_desk_thread_reads').upsert(
    {
      user_id: user.id,
      request_id: params.id,
      last_read_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,request_id' }
  );

  const savedRequest = toDealDeskRequest(parent as DealDeskRow);
  const manager = canManageDealDesk(user.email, role);
  const recipients = dealDeskRecipients();
  const notify = manager
    ? { to: savedRequest.submittedByEmail, toName: savedRequest.submittedByName }
    : {
        to: recipients.map((recipient) => recipient.email).join(', '),
        toName: recipients.map((recipient) => recipient.name).join(', '),
      };

  const zap = await notifyZapierDealDeskOnce(
    buildDealDeskCommentPayload({
      ...zapierRequestFields(savedRequest),
      commentBody,
      commenterName: name,
      to: notify.to,
      toName: notify.toName,
    })
  );
  if (!zap.sent) console.warn('[deal-desk] comment email not sent:', 'reason' in zap ? zap.reason : zap.error);

  return NextResponse.json({ comment: toDealDeskComment(data as DealDeskCommentRow) });
}
