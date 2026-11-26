import { NextResponse } from 'next/server';
import { currentOfficer } from '@/lib/deal-desk-api';

type RouteContext = { params: { id: string } };

export async function POST(_request: Request, { params }: RouteContext) {
  const { user, supabase } = await currentOfficer();
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

  const { data: parent } = await supabase
    .from('deal_desk_requests')
    .select('id')
    .eq('id', params.id)
    .maybeSingle();
  if (!parent) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });

  const { error } = await supabase.from('deal_desk_thread_reads').upsert(
    {
      user_id: user.id,
      request_id: params.id,
      last_read_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,request_id' }
  );
  if (error) {
    console.error('[deal-desk] mark read failed:', error.message);
    return NextResponse.json({ error: 'Could not mark the thread as read.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
