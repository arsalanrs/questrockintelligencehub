import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { TrainingDeskDownloads } from '@/components/TrainingDeskDownloads';
import { UniversityCourseCatalog } from '@/components/UniversityCourseCatalog';
import { UniversityGate } from '@/components/UniversityGate';
import { UniversityShell } from '@/components/UniversityShell';
import { coursesForSeat, getSeat, loLessonGroups } from '@/lib/university';

type PageProps = {
  params: { track: string; seat: string };
};

export function generateMetadata({ params }: PageProps) {
  const found = getSeat(params.track, params.seat);
  return {
    title: found ? `${found.seat.name} — QuestRock University` : 'Track — QuestRock University',
  };
}

export default function UniversitySeatPage({ params }: PageProps) {
  const found = getSeat(params.track, params.seat);
  if (!found) notFound();
  const { track, seat } = found;
  const courses = coursesForSeat(track.id, seat.id);
  const groups = loLessonGroups
    .map((group) => ({
      ...group,
      courses: courses.filter((course) => course.group === group.id),
    }))
    .filter((group) => group.courses.length > 0);

  return (
    <UniversityShell
      kicker={`QuestRock University · ${track.name}`}
      title={seat.name}
      description={seat.teaser}
      backHref="/university/training"
      backLabel="← Training"
    >
      <UniversityGate>
        {seat.open ? (
          <div className="space-y-7 sm:space-y-8">
            {seat.id === 'loan-officer' ? (
              <>
                <p className="rounded-[16px] border border-[var(--border-card)] bg-green-pale px-4 py-4 text-sm leading-relaxed text-green sm:px-5">
                  Watch both Sales Process lessons — the 50-30-20 Rule and Beyond Wow & Referrals —
                  all the way through, then pass the three-question check. That’s your Loan Officer
                  certificate — saved here on the Hub. Keep the Sales Doctrine and Mini-Application
                  Call Checklist open on your desk while you train.
                </p>
                <TrainingDeskDownloads />
              </>
            ) : null}
            <UniversityCourseCatalog groups={groups} courses={courses} />
            {courses.length === 0 ? (
              <p className="text-sm text-text-muted">Lessons for this seat are on the way.</p>
            ) : null}
          </div>
        ) : (
          <div className="rounded-[18px] border border-[var(--border-card)] bg-white p-5 sm:p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-green-pale text-green-mid">
              <Lock className="h-5 w-5" strokeWidth={2} />
            </div>
            <h2 className="font-display text-2xl text-green">This seat’s coming</h2>
            <p className="mt-3 max-w-xl text-sm font-light leading-relaxed text-text-muted">
              You can see it so the ladder is real. Finish Loan Officer first — then we open the next
              seat for the people who hold it.
            </p>
            <Link
              href="/university/training/sales/loan-officer"
              className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-green-mid no-underline hover:underline"
            >
              Open Loan Officer →
            </Link>
          </div>
        )}
      </UniversityGate>
    </UniversityShell>
  );
}
