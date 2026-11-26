import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';
import { LoResourcesHome } from '@/components/LoResourcesHome';
import { getHubViewerContext } from '@/lib/hub-viewer-context';

export const metadata = {
  title: 'LO Resources — QuestRock Intelligence Hub',
  description: 'Loan Officer training and underwriting checklists.',
};

export default async function LoResourcesPage() {
  const ctx = await getHubViewerContext();

  return (
    <>
      <Header
        liveCount={0}
        userName={ctx.viewerName ?? undefined}
        userRole={ctx.viewerRole ?? undefined}
        userEmail={ctx.viewerEmail ?? undefined}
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Tools</p>
        <h1 className="font-display mt-2 text-3xl text-green">LO Resources</h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm leading-relaxed text-text-muted">
          Training and the document lists you need before a file goes to underwriting.
        </p>
        <LoResourcesHome />
      </main>
      <Footer platformCount={0} />
    </>
  );
}
