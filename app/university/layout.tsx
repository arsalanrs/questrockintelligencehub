import { redirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { UniversityNavigation } from '@/components/UniversityNavigation';
import { UniversityProgressProvider } from '@/components/UniversityProgress';
import { canAccessUniversity } from '@/lib/university-access';
import { emptyProgress } from '@/lib/university';
import { loadUniversityProgress } from '@/lib/university-progress';
import { getHubViewerContext } from '@/lib/hub-viewer-context';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function UniversityLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getHubViewerContext();
  if (!canAccessUniversity(ctx.viewerRole, ctx.viewerEmail, ctx.resolvedPersona.kind)) {
    redirect('/');
  }
  let progress = emptyProgress();
  if (ctx.authUserId) {
    try {
      const supabase = await createSupabaseServerClient();
      progress = await loadUniversityProgress(supabase, ctx.authUserId);
    } catch {
      progress = emptyProgress();
    }
  }

  return (
    <div className="min-h-screen bg-beige">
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
      <UniversityProgressProvider initial={progress}>
        <UniversityNavigation>{children}</UniversityNavigation>
      </UniversityProgressProvider>
    </div>
  );
}
