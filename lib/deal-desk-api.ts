import {
  DEAL_DESK_SELECT,
  toDealDeskComment,
  toDealDeskRequest,
  unreadCommentCount,
  type DealDeskCommentRow,
  type DealDeskRequest,
  type DealDeskRow,
} from '@/lib/deal-desk';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function currentOfficer() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, name: '', role: null as string | null, supabase };

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  const name =
    (profile?.full_name && String(profile.full_name).trim()) ||
    user.email?.split('@')[0] ||
    'Loan Officer';

  return { user, name, role: (profile?.role as string | undefined) ?? null, supabase };
}

export async function loadDealDeskRequests(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string
): Promise<DealDeskRequest[]> {
  const { data, error } = await supabase
    .from('deal_desk_requests')
    .select(DEAL_DESK_SELECT)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw error;
  const rows = (data ?? []) as DealDeskRow[];
  const ids = rows.map((row) => row.id);
  if (!ids.length) return [];

  const [{ data: comments }, { data: reads }] = await Promise.all([
    supabase
      .from('deal_desk_comments')
      .select('id, request_id, author_user_id, author_name, author_email, body, created_at, updated_at')
      .in('request_id', ids)
      .order('created_at', { ascending: true }),
    supabase.from('deal_desk_thread_reads').select('request_id, last_read_at').eq('user_id', userId),
  ]);

  const commentsByRequest = new Map<string, ReturnType<typeof toDealDeskComment>[]>();
  for (const row of (comments ?? []) as DealDeskCommentRow[]) {
    const list = commentsByRequest.get(row.request_id) ?? [];
    list.push(toDealDeskComment(row));
    commentsByRequest.set(row.request_id, list);
  }

  const readByRequest = new Map<string, string>();
  for (const row of (reads ?? []) as Array<{ request_id: string; last_read_at: string }>) {
    readByRequest.set(row.request_id, row.last_read_at);
  }

  return rows.map((row) => {
    const thread = commentsByRequest.get(row.id) ?? [];
    return toDealDeskRequest(row, thread, unreadCommentCount(thread, userId, readByRequest.get(row.id)));
  });
}
