import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';
import { ProcessingResourcesHome } from '@/components/ProcessingResourcesHome';
import { getHubViewerContext } from '@/lib/hub-viewer-context';

export const metadata = {
  title: 'Processing Resources — QuestRock Intelligence Hub',
  description: 'Processing checklists, title & insurance clauses, and the QuestRock Investors directory.',
};

export default async function ProcessingResourcesPage({
  searchParams,
}: {
  searchParams?: { tab?: string; profile?: string };
}) {
  const ctx = await getHubViewerContext();
  const initialTab = searchParams?.profile ? 'investors' : searchParams?.tab;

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
        <h1 className="font-display mt-2 text-3xl text-green">Processing Resources</h1>
        <p className="mb-8 mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
          Full submission checklists, lender title and insurance clauses, and the QuestRock Investors directory.
        </p>
        <ProcessingResourcesHome initialTab={initialTab} initialProfileId={searchParams?.profile} />
      </main>
      <Footer platformCount={0} />
      <style>{`
        @media print {
          header, footer, .print\\:hidden { display: none !important; }
          main { padding: 0 !important; max-width: none !important; }
        }
      `}</style>
    </>
  );
}
