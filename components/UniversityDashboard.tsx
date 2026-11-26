'use client';

import Link from 'next/link';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Play,
  Sparkles,
} from 'lucide-react';
import { TrainingDeskDownloads } from '@/components/TrainingDeskDownloads';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { LO_CERT_COURSES, coursePassed, loCourses, orientationComplete } from '@/lib/university';
import { LEGACY_ORIENTATION_IDS, ORIENTATION_SECTIONS } from '@/lib/university-orientation';

const stages = [
  { id: ORIENTATION_SECTIONS.tools, title: 'Set up your tools', description: 'Get access to the apps you use every day.' },
  { id: ORIENTATION_SECTIONS.team, title: 'Meet your team', description: 'Get familiar with the people behind QuestRock.' },
  { id: ORIENTATION_SECTIONS.equipment, title: 'Your equipment', description: 'Confirm your computer and setup.' },
  { id: ORIENTATION_SECTIONS.confirm, title: 'Final confirmation', description: 'Check everything before starting training.' },
];

export function UniversityDashboard() {
  const { progress } = useUniversityProgress();
  const ready = orientationComplete(progress);
  const legacy = LEGACY_ORIENTATION_IDS.every((id) => progress.orientation.includes(id));
  const stageDone = stages.map((stage) => legacy || progress.orientation.includes(stage.id));
  const stageCount = stageDone.filter(Boolean).length;
  const coursesDone = loCourses.filter((course) => coursePassed(progress, course.id)).length;
  const certificate = progress.certs.includes('loan-officer');
  const nextLesson = loCourses.find((course) => !course.external && !coursePassed(progress, course.id));
  const ctaHref = ready
    ? (nextLesson?.href ?? '/university/training/sales/loan-officer')
    : '/university/orientation';
  const ctaText = !ready
    ? stageCount
      ? 'Continue orientation'
      : 'Start orientation'
    : nextLesson
      ? 'Continue learning'
      : 'Explore training';
  const certCount = LO_CERT_COURSES.filter((id) => coursePassed(progress, id)).length;
  const pathPercent = Math.round((100 * certCount) / LO_CERT_COURSES.length);

  return (
    <div className="space-y-5 pb-10 sm:space-y-[18px] sm:pb-12">
      <section className="relative isolate grid min-h-[220px] overflow-hidden rounded-[22px] bg-green px-6 py-8 text-white sm:min-h-[257px] sm:grid-cols-[minmax(0,1.4fr)_minmax(210px,0.6fr)] sm:items-center sm:px-9 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[85px] -top-[230px] -z-10 h-[520px] w-[520px] rounded-full border border-white/10 shadow-[0_0_0_68px_rgba(189,235,193,0.02),0_0_0_140px_rgba(189,235,193,0.03)]"
        />
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.19em] text-[var(--gold)]">
            <Sparkles className="h-4 w-4" /> QuestRock University
          </span>
          <h1 className="font-display mt-4 text-[clamp(2rem,3.05vw,3.25rem)] font-normal leading-[1.06] tracking-[-0.04em]">
            {!ready
              ? "Let's get you started."
              : certificate
                ? "You're certified. Keep growing."
                : 'Ready for your next class?'}
          </h1>
          <p className="mt-3 max-w-[560px] text-[13px] leading-7 text-[#d8e5dc]">
            {!ready
              ? 'Finish your onboarding essentials to unlock your learning journey.'
              : nextLesson
                ? `Pick up exactly where you left off. Up next: ${nextLesson.title}.`
                : "You've completed the available lessons. Review your path or keep the desk copies handy for training."}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              href={ctaHref}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-semibold text-green no-underline shadow-[0_5px_15px_rgba(0,0,0,0.08)] transition hover:bg-[#edf7ef] sm:flex-none sm:px-[17px]"
            >
              {ctaText} →
            </Link>
            <Link
              href="/university/training"
              className="inline-flex min-h-11 items-center rounded-[10px] border border-white/50 bg-transparent px-4 text-[13px] font-semibold text-white no-underline hover:bg-white/10"
            >
              See learning path
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4 border-t border-white/20 pt-5 sm:mt-0 sm:justify-self-end sm:border-0 sm:pt-0 sm:gap-[22px]">
          <div
            role="img"
            aria-label={`Loan Officer learning path ${pathPercent} percent complete`}
            className="relative grid h-14 w-14 place-items-center rounded-full sm:h-[139px] sm:w-[139px]"
            style={{
              background: `conic-gradient(#a9d4b3 ${pathPercent}%, rgba(255,255,255,0.16) 0)`,
            }}
          >
            <div className="absolute inset-1.5 rounded-full bg-[#1b4031] sm:inset-[10px]" />
            <div className="relative z-[1] text-center">
              <strong className="font-display text-[19px] font-normal leading-none sm:text-[39px]">
                {pathPercent}%
              </strong>
              <span className="mt-0.5 block text-[7px] text-[#bfd1c4] sm:mt-1 sm:text-[10px]">complete</span>
            </div>
          </div>
          <div className="min-w-0 sm:w-[130px]">
            <strong className="block text-xs font-bold leading-snug">
              Loan Officer
              <br className="hidden sm:block" /> learning path
            </strong>
            <span className="mt-1 block text-[11px] leading-snug text-[#b1c7b9]">
              {certCount} of {LO_CERT_COURSES.length} required courses completed
            </span>
            <div className="mt-3 hidden h-0.5 w-9 bg-[#dcc47f] sm:block" />
          </div>
        </div>
      </section>

      <section aria-label="Your learning statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat
          icon={<CheckCircle2 className="h-5 w-5" />}
          label="Orientation"
          value={`${stageCount}`}
          total="/ 4"
          note={ready ? 'All steps completed' : 'Steps complete'}
        />
        <Stat
          icon={<BookOpen className="h-5 w-5" />}
          label="Lessons passed"
          value={String(coursesDone)}
          note={`${loCourses.length} available lessons`}
        />
        <Stat
          icon={<Sparkles className="h-5 w-5" />}
          label="Points earned"
          value={String(progress.pointsTotal)}
          note="Saved to your account"
        />
        <Stat
          icon={<Award className="h-5 w-5" />}
          label="Loan Officer"
          value={certificate ? 'Done' : String(certCount)}
          total={certificate ? undefined : `/ ${LO_CERT_COURSES.length}`}
          note={certificate ? 'Certificate earned' : 'Required courses passed'}
        />
      </section>

      <div className="pt-2 sm:pt-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.145em] text-[#4a8061]">Your progress</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <h2 className="font-display text-[25px] font-normal tracking-tight text-green sm:text-[28px]">
            Stay on track
          </h2>
          <span className="hidden text-[11px] text-[#8a968e] sm:inline">A snapshot of your learning journey</span>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" aria-label="Course progress">
        <article className="rounded-[18px] border border-[var(--line)] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-[26px] font-medium tracking-tight text-green">Orientation</h3>
            <span className="inline-flex min-h-[30px] items-center rounded-full border border-[var(--line)] bg-white px-2.5 text-[11px] font-semibold text-green">
              {ready ? 'Completed' : `${stageCount} of 4 complete`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Orientation progress"
            aria-valuenow={stageCount}
            aria-valuemin={0}
            aria-valuemax={4}
            className="mt-3 h-[5px] overflow-hidden rounded-full bg-[#e0e7dd]"
          >
            <div className="h-full rounded-full bg-green-mid" style={{ width: `${stageCount * 25}%` }} />
          </div>
          <ol className="mt-2">
            {stages.map((stage, index) => {
              const done = stageDone[index];
              const next = !ready && !done && stages.slice(0, index).every((_, i) => stageDone[i]);
              return (
                <li key={stage.id} className="flex items-center gap-3 border-b border-[#e9ece5] py-2.5 last:border-0">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      done ? 'bg-green text-white' : 'bg-green-pale text-green-mid'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : index + 1}
                  </span>
                  <span>
                    <strong className="block text-sm text-green">{stage.title}</strong>
                    <small className="text-xs text-text-muted">{stage.description}</small>
                  </span>
                  <span className="ml-auto text-[11px] text-text-muted">
                    {done ? 'Complete' : next ? 'Next' : 'Locked'}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4">
            <Link
              href="/university/orientation"
              className="inline-flex min-h-11 items-center rounded-full bg-green px-4 text-[13px] font-semibold text-white no-underline hover:bg-green-mid"
            >
              {ready ? 'Review steps →' : stageCount ? 'Continue orientation →' : 'Start orientation →'}
            </Link>
          </div>
        </article>

        <article className="rounded-[18px] border border-[var(--line)] bg-white p-5 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">Your learning path</p>
          <h3 className="font-display mt-2.5 text-[26px] font-medium tracking-tight text-green">Loan Officer</h3>
          <p className="mt-2 text-xs text-text-muted">
            {certCount} of {LO_CERT_COURSES.length} required courses passed ·{' '}
            {certificate ? 'Certificate earned' : 'Certificate in progress'}
          </p>
          <div className="mt-3 h-[5px] overflow-hidden rounded-full bg-[#e0e7dd]">
            <div className="h-full rounded-full bg-green-mid" style={{ width: `${pathPercent}%` }} />
          </div>
          <ul className="mt-2">
            {LO_CERT_COURSES.map((id) => {
              const course = loCourses.find((item) => item.id === id);
              if (!course) return null;
              const done = coursePassed(progress, id);
              return (
                <li key={id} className="flex items-center gap-3 border-b border-[#e9ece5] py-2.5 last:border-0">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-green-pale text-green-mid">
                    {done ? <Check className="h-4 w-4" /> : <Play className="h-3.5 w-3.5" />}
                  </span>
                  <span>
                    <strong className="block text-sm text-green">{course.title}</strong>
                    <small className="text-xs text-text-muted">Required for certification</small>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4">
            <Link
              href="/university/training/sales/loan-officer"
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] bg-white px-4 text-[13px] font-semibold text-green no-underline hover:bg-green-pale"
            >
              Browse classes →
            </Link>
          </div>
        </article>
      </section>

      {ready && nextLesson ? (
        <section className="grid grid-cols-[41px_minmax(0,1fr)] items-start gap-3 rounded-[20px] border border-[var(--line)] bg-white p-5 sm:flex sm:min-h-[114px] sm:items-center sm:gap-[18px] sm:px-7 sm:py-6">
          <div className="flex h-[41px] w-[41px] items-center justify-center rounded-[11px] bg-[#edf5ee] text-[#3a7855] sm:h-[52px] sm:w-[52px] sm:rounded-[14px]">
            <Play className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.145em] text-[#3d7c59]">
              Continue where you left off
            </p>
            <h3 className="font-display mt-2 text-[21px] font-normal tracking-tight text-green">{nextLesson.title}</h3>
            <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[#7a8680]">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {nextLesson.duration} · {nextLesson.summary}
              </span>
            </p>
          </div>
          <Link
            href={nextLesson.href}
            className="col-span-2 mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[11px] bg-green px-4 text-xs font-bold text-white no-underline hover:bg-green-mid sm:col-span-1 sm:mt-0 sm:ml-auto sm:w-auto"
          >
            <Play className="h-4 w-4" />
            Open lesson
          </Link>
        </section>
      ) : null}

      <div className="pt-2">
        <TrainingDeskDownloads kicker="" heading="Training desk" />
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  total,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  total?: string;
  note: string;
}) {
  return (
    <div className="flex min-h-[130px] flex-col items-start rounded-[16px] border border-[var(--line)] bg-white px-4 py-4 sm:min-h-[130px] sm:px-[17px] sm:py-[17px]">
      <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#e9f4ec] text-[#307853] sm:h-9 sm:w-9">
        {icon}
      </div>
      <p className="text-[10.5px] text-[#77817a] sm:text-[11px]">{label}</p>
      <div className="mt-1.5 flex items-baseline gap-1">
        <p className="font-display text-[27px] font-normal leading-none tracking-tight text-green sm:text-[29px]">
          {value}
        </p>
        {total ? <span className="font-display text-[17px] text-[#708174]">{total}</span> : null}
      </div>
      <p className="mt-2 text-[10px] leading-snug text-[#86908b] sm:text-[10.5px]">{note}</p>
    </div>
  );
}
