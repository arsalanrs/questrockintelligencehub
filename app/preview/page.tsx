import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HubPersonaSwitcher } from '@/components/HubPersonaSwitcher';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';
import { getHubViewerContext } from '@/lib/hub-viewer-context';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'View as — QuestRock Intelligence Hub',
  description: 'Preview the Intelligence Hub as different roles and loan officers.',
};

export default async function HubPreviewPage() {
  const ctx = await getHubViewerContext();

  if (!ctx.authUserId) {
    redirect('/login?redirectTo=/preview');
  }

  if (!ctx.canPersonaPreview) {
    return (
      <>
        <Header liveCount={0} userName={ctx.viewerName ?? undefined} userRole={ctx.viewerRole ?? undefined} />
        <main className="mx-auto max-w-hub px-6 py-16 sm:px-12">
          <h1 className="font-display text-2xl font-semibold text-green">View as</h1>
          <p className="mt-3 max-w-lg text-sm text-text-muted">
            Persona preview is limited to authorized Hub administrators.
          </p>
          <Link href="/" className="mt-6 inline-flex text-sm font-medium text-green-mid hover:underline">
            ← Back to Hub
          </Link>
        </main>
        <Footer platformCount={0} />
      </>
    );
  }

  return (
    <>
      <Header
        liveCount={0}
        userName={ctx.viewerName ?? undefined}
        userRole={ctx.viewerRole ?? undefined}
        userEmail={ctx.viewerEmail ?? undefined}
        canPersonaPreview
        resolvedPersona={ctx.resolvedPersona}
        loRoster={ctx.loRoster}
        previewActive={ctx.previewActive}
      />
      <HubPreviewBanner resolvedPersona={ctx.resolvedPersona} />
      <main className="mx-auto max-w-hub px-6 py-10 sm:px-12">
        <Link href="/" className="mb-6 inline-flex text-sm font-medium text-green-mid no-underline hover:underline">
          ← Back to Hub
        </Link>
        <h1 className="font-display text-2xl font-semibold text-green sm:text-3xl">View Intelligence Hub as…</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
          Pick a role or a specific loan officer to see which platform tiles, tools, and Investor Hub links they
          get. This does not change your password or Supabase account — only how the Hub presents access.
        </p>
        <div className="mt-8 max-w-xl rounded-2xl border border-[var(--border-card)] bg-green p-5 shadow-[0_4px_24px_rgba(26,60,46,0.12)]">
          <HubPersonaSwitcher resolvedPersona={ctx.resolvedPersona} loRoster={ctx.loRoster} />
        </div>
        <p className="mt-6 text-xs text-text-muted">
          Branch Builder uses the <span className="font-medium">manager</span> role for Hub access checks. Generic
          Loan Officer uses Tyler Johnson&apos;s roster entry for Investor apply links.
        </p>
      </main>
      <Footer platformCount={0} />
    </>
  );
}
