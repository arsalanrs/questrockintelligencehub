import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { DealDeskDesk } from '@/components/DealDeskDesk';
import { canManageDealDesk } from '@/lib/deal-desk';
import { loadDealDeskRequests } from '@/lib/deal-desk-api';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getHubViewerContext } from '@/lib/hub-viewer-context';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Deal Desk Help — QuestRock Intelligence Hub',
  description: 'Submit a Deal Desk request and follow the live queue.',
};

export default async function DealDeskPage() {
  const ctx = await getHubViewerContext();
  const userName = ctx.viewerName ?? 'Loan Officer';
  const userEmail = ctx.viewerEmail ?? '';
  const userRole = ctx.viewerRole ?? undefined;
  const canManage = canManageDealDesk(ctx.viewerEmail, ctx.viewerRole);
  let initialRequests: Awaited<ReturnType<typeof loadDealDeskRequests>> = [];

  try {
    const supabase = await createSupabaseServerClient();
    if (ctx.authUserId) {
      initialRequests = await loadDealDeskRequests(supabase, ctx.authUserId);
    }
  } catch {
    /* middleware handles auth */
  }

  return (
    <>
      <Header
        liveCount={0}
        userName={userName}
        userRole={userRole}
        userEmail={userEmail}
        canPersonaPreview={ctx.canPersonaPreview}
        previewActive={ctx.previewActive}
        resolvedPersona={ctx.resolvedPersona}
        loRoster={ctx.loRoster}
      />
      <HubPreviewBanner resolvedPersona={ctx.resolvedPersona} />
      <main className="mx-auto max-w-hub px-6 py-10 sm:px-12">
        <Link href="/" className="mb-6 inline-flex text-sm font-medium text-green-mid no-underline hover:underline">
          ← Back to Hub
        </Link>
        <div className="mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Internal · Deal Desk</p>
          <h1 className="font-display mt-2 text-2xl font-semibold text-green sm:text-3xl">Deal Desk Help</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
            Need help with a deal? Send it over to Deal Desk and we’ll take a look, work through your scenario, and get
            back to you within the turn time for your selected track. Loan track may be adjusted upon initial review.
          </p>
        </div>
        <DealDeskDesk
          officerName={userName}
          officerEmail={userEmail}
          canManage={canManage}
          initialRequests={initialRequests}
        />
      </main>
      <Footer platformCount={0} />
    </>
  );
}
