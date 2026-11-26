import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';
import { LoChecklist } from '@/components/LoChecklist';
import { getHubViewerContext } from '@/lib/hub-viewer-context';

export const metadata = {
  title: 'Checklists — LO Resources',
  description: 'Documents needed to submit a loan to underwriting.',
};

export default async function LoChecklistsPage() {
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
        <Link
          href="/tools/lo-resources"
          className="mb-6 inline-flex text-sm font-medium text-green-mid no-underline hover:underline"
        >
          ← LO Resources
        </Link>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
          LO Resources · Checklists
        </p>
        <h1 className="font-display mt-2 text-3xl text-green">Underwriting checklists</h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm leading-relaxed text-text-muted">
          Shorter list for loan officers. Processing keeps the full file list under Processing Resources.
        </p>
        <LoChecklist />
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
