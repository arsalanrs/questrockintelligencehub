import { NextResponse } from 'next/server';
import { currentOfficer } from '@/lib/deal-desk-api';
import { canManageDealDesk, toDealDeskComment, type DealDeskCommentRow } from '@/lib/deal-desk';

type RouteContext = { params: { id: string; commentId: string } };

function canMutateComment(
  userId: string,
  userEmail: string | undefined,
  role: string | null,
  comment: DealDeskCommentRow,
) {
  if (comment.author_user_id === userId) return true;
  return canManageDealDesk(userEmail, role);
}

async function loadComment(supabase: Awaited<ReturnType<typeof currentOfficer>>['supabase'], requestId: string, commentId: string) {
  const { data, error } = await supabase
    .from('deal_desk_comments')
    .select('id, request_id, author_user_id, author_name, author_email, body, created_at, updated_at')
    .eq('id', commentId)
    .eq('request_id', requestId)
    .maybeSingle();
  if (error || !data) return null;
  return data as DealDeskCommentRow;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { user, role, supabase } = await currentOfficer();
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

  const existing = await loadComment(supabase, params.id, params.commentId);
  if (!existing) return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
  if (!canMutateComment(user.id, user.email, role, existing)) {
    return NextResponse.json({ error: 'You cannot edit this comment.' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('deal_desk_comments')
    .update({ body: commentBody, updated_at: new Date().toISOString() })
    .eq('id', params.commentId)
    .select('id, request_id, author_user_id, author_name, author_email, body, created_at, updated_at')
    .single();

  if (error || !data) {
    console.error('[deal-desk] comment update failed:', error?.message);
    return NextResponse.json({ error: 'Could not update the comment.' }, { status: 500 });
  }

  return NextResponse.json({ comment: toDealDeskComment(data as DealDeskCommentRow) });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { user, role, supabase } = await currentOfficer();
  if (!user?.email) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  const existing = await loadComment(supabase, params.id, params.commentId);
  if (!existing) return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
  if (!canMutateComment(user.id, user.email, role, existing)) {
    return NextResponse.json({ error: 'You cannot delete this comment.' }, { status: 403 });
  }

  const { error } = await supabase.from('deal_desk_comments').delete().eq('id', params.commentId);
  if (error) {
    console.error('[deal-desk] comment delete failed:', error.message);
    return NextResponse.json({ error: 'Could not delete the comment.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: params.commentId });
}
