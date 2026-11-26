import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { HubHomeShortcuts } from '@/components/HubHomeShortcuts';
import { ProjectGrid } from '@/components/ProjectGrid';
import { ReportingSection } from '@/components/ReportingSection';
import { Footer } from '@/components/Footer';
import { HubPreviewBanner } from '@/components/HubPreviewBanner';
import { projects } from '@/lib/projects';
import { canAccessShapePhoneZap } from '@/lib/shapephonezap-access';
import { canAccessCallTracker } from '@/lib/call-tracker-access';
import { canAccessReportingHub } from '@/lib/reporting-hub-access';
import { canAccessQRDashboard } from '@/lib/qrdashboard-access';
import { canAccessVerificationBot } from '@/lib/verificationbot-access';
import { canAccessQuestRockAI } from '@/lib/questrock-ai-access';
import { canAccessUniversity } from '@/lib/university-access';
import { getHubViewerContext } from '@/lib/hub-viewer-context';

export default async function Home() {
  const ctx = await getHubViewerContext();
  const userEmail = ctx.viewerEmail ?? undefined;
  const userName = ctx.viewerName ?? undefined;
  const userRole = ctx.viewerRole ?? undefined;
  /** Tile + section gates: preview persona when View as is on, otherwise real signed-in account. */
  const gateEmail = (ctx.previewActive ? userEmail : ctx.authEmail) ?? undefined;

  const isBranchBuilder =
    ctx.resolvedPersona.kind === 'branch_builder' ||
    (ctx.resolvedPersona.kind === 'self' && userRole === 'manager');
  const hiddenForBranchBuilder = new Set([
    'call-tracker',
    'email-campaign-tracker',
    'qr-income-bot',
    'creditrepair',
    'verificationbot',
    'qrdashboard',
    'shapephonezap',
  ]);

  const canReporting = canAccessReportingHub(gateEmail);

  const visibleProjects = projects.filter((p) => {
    if (p.id === 'it-support') return false;
    if (isBranchBuilder && hiddenForBranchBuilder.has(p.id)) return false;
    if (p.section === 'reporting') {
      if (ctx.previewActive && ctx.resolvedPersona.kind !== 'executive') return false;
      if (!canReporting) return false;
      if (p.id === 'call-tracker') return canAccessCallTracker(gateEmail);
      if (p.id === 'email-campaign-tracker') return canReporting;
      return canReporting;
    }
    if (p.id === 'qrscoreboard' && userRole === 'loan_officer') return false;
    if (p.id === 'shapephonezap') return canAccessShapePhoneZap(gateEmail);
    if (p.id === 'qrdashboard') return canAccessQRDashboard(gateEmail);
    if (p.id === 'verificationbot') return canAccessVerificationBot();
    if (p.id === 'questrock-ai') return canAccessQuestRockAI(gateEmail);
    return true;
  });

  const reportingProjects = visibleProjects.filter((p) => p.section === 'reporting');
  const platformProjects = visibleProjects.filter((p) => p.section !== 'reporting');
  const liveCount = visibleProjects.filter((p) => p.status === 'live').length;
  const showUniversity = canAccessUniversity(userRole, userEmail, ctx.resolvedPersona.kind);

  return (
    <>
      <Header
        liveCount={liveCount}
        userName={userName}
        userRole={userRole}
        userEmail={userEmail}
        canPersonaPreview={ctx.canPersonaPreview}
        previewActive={ctx.previewActive}
        resolvedPersona={ctx.resolvedPersona}
        loRoster={ctx.loRoster}
      />
      <HubPreviewBanner resolvedPersona={ctx.resolvedPersona} />
      <main>
        <Hero projectCount={visibleProjects.length} liveDeployCount={liveCount} />
        <HubHomeShortcuts showUniversity={showUniversity} />
        <ReportingSection projects={reportingProjects} />
        <div className="mx-auto flex max-w-hub items-center gap-4 px-6 pb-4 pt-2 sm:px-12">
          <h2 className="whitespace-nowrap font-display text-[28px] font-medium text-green">All Platforms</h2>
          <div className="h-px flex-1 bg-[var(--line)]" />
        </div>
        <ProjectGrid projects={platformProjects} />
      </main>
      <Footer platformCount={visibleProjects.length} />
    </>
  );
}