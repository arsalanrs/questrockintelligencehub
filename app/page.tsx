import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { ProjectGrid } from '@/components/ProjectGrid';
import { ReportingSection } from '@/components/ReportingSection';
import { Footer } from '@/components/Footer';
import { projects } from '@/lib/projects';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { canAccessShapePhoneZap } from '@/lib/shapephonezap-access';
import { canAccessCallTracker } from '@/lib/call-tracker-access';
import { canAccessReportingHub } from '@/lib/reporting-hub-access';
import { canAccessQRDashboard } from '@/lib/qrdashboard-access';
import { canAccessVerificationBot } from '@/lib/verificationbot-access';

export default async function Home() {
  let userEmail: string | undefined;
  let userName: string | undefined;
  let userRole: string | undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userEmail = user.email ?? undefined;
      const { data: profile } = await supabase
        .from('users')
        .select('full_name, role')
        .eq('id', user.id)
        .maybeSingle();
      userName = profile?.full_name ?? user.email?.split('@')[0];
      userRole = profile?.role ?? undefined;
    }
  } catch {
    /* missing env or unauthenticated — middleware handles redirect */
  }

  const canReporting = canAccessReportingHub(userEmail);

  const visibleProjects = projects.filter((p) => {
    if (p.id === 'it-support') return false;
    if (p.section === 'reporting') {
      if (!canReporting) return false;
      if (p.id === 'call-tracker') return canAccessCallTracker(userEmail);
      if (p.id === 'email-campaign-tracker') return canReporting;
      return canReporting;
    }
    if (p.id === 'qrscoreboard' && userRole === 'loan_officer') return false;
    if (p.id === 'shapephonezap') return canAccessShapePhoneZap(userEmail);
    if (p.id === 'qrdashboard') return canAccessQRDashboard(userEmail);
    if (p.id === 'verificationbot') return canAccessVerificationBot(userRole);
    return true;
  });

  const reportingProjects = visibleProjects.filter((p) => p.section === 'reporting');
  const platformProjects = visibleProjects.filter((p) => p.section !== 'reporting');
  const liveCount = visibleProjects.filter((p) => p.status === 'live').length;

  return (
    <>
      <Header liveCount={liveCount} userName={userName} userRole={userRole} />
      <main>
        <Hero projectCount={visibleProjects.length} liveDeployCount={liveCount} />
        <ReportingSection projects={reportingProjects} />
        <div className="mx-auto flex max-w-hub items-center gap-5 px-6 pb-6 pt-4 sm:px-12">
          <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-text-muted">
            All Platforms
          </span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>
        <ProjectGrid projects={platformProjects} />
      </main>
      <Footer platformCount={visibleProjects.length} />
    </>
  );
}