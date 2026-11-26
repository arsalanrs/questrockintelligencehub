'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, Check, CirclePlay, Clock3, ExternalLink } from 'lucide-react';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { coursePassed, type UniversityCourse } from '@/lib/university';

type Group = { id: string; title: string; note: string; courses: UniversityCourse[] };

export function UniversityCourseCatalog({
  groups,
  courses,
}: {
  groups: Group[];
  courses: UniversityCourse[];
}) {
  const { progress } = useUniversityProgress();
  const passed = courses.filter((course) => coursePassed(progress, course.id)).length;
  const available = courses.filter((course) => !course.external);
  const next = available.find((course) => !coursePassed(progress, course.id));
  const percentage = courses.length ? Math.round((passed / courses.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <section
        aria-label="Your class progress"
        className="rounded-[22px] border border-[var(--line)] bg-white px-5 py-5 sm:px-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-green-mid">
              Your learning progress
            </p>
            <h2 className="mt-2 font-display text-2xl text-green">
              {passed} of {courses.length} classes passed
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              A green check means your pass has been saved to your account.
            </p>
          </div>
          {next ? (
            <Link
              href={next.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 text-sm font-semibold text-white no-underline transition hover:bg-green-mid focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              {passed ? 'Continue learning' : 'Start learning'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
        <div
          role="progressbar"
          aria-label="Classes passed"
          aria-valuenow={passed}
          aria-valuemin={0}
          aria-valuemax={courses.length}
          className="mt-5 h-2 overflow-hidden rounded-full bg-beige-dark"
        >
          <div className="h-full rounded-full bg-green-mid transition-[width]" style={{ width: `${percentage}%` }} />
        </div>
      </section>

      {groups.map((group, groupIndex) => {
        const groupPassed = group.courses.filter((course) => coursePassed(progress, course.id)).length;
        return (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[.13em] text-green-mid">
                  Module {String(groupIndex + 1).padStart(2, '0')}
                </p>
                <h2 id={`group-${group.id}`} className="mt-1 font-display text-[25px] text-green">
                  {group.title}
                </h2>
                <p className="mt-1 text-sm leading-6 text-text-muted">{group.note}</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-mid">
                {groupPassed}/{group.courses.length} passed
              </span>
            </div>
            <ol className="m-0 grid list-none gap-2.5 p-0">
              {group.courses.map((course, index) => {
                const isPassed = coursePassed(progress, course.id);
                const isWatched = progress.watched.includes(course.id);
                const isNext = next?.id === course.id;
                const state = isPassed
                  ? 'Passed'
                  : isNext
                    ? 'Next class'
                    : isWatched
                      ? 'Quiz pending'
                      : 'Not started';
                return (
                  <li key={course.id}>
                    <Link
                      href={course.href}
                      target={course.external ? '_blank' : undefined}
                      rel={course.external ? 'noopener noreferrer' : undefined}
                      aria-label={`${course.title}, ${state}`}
                      className={`group flex items-center gap-4 rounded-[18px] border px-4 py-4 no-underline shadow-[0_3px_14px_rgba(26,60,46,.025)] transition hover:-translate-y-[1px] hover:shadow-[0_8px_22px_rgba(26,60,46,.075)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green sm:px-5 ${
                        isPassed
                          ? 'border-green-light/40 bg-green-pale'
                          : isNext
                            ? 'border-green/20 bg-cream'
                            : 'border-[var(--line)] bg-white hover:border-green-mid'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 ${
                          isPassed
                            ? 'border-green-mid bg-green-mid text-white'
                            : isWatched
                              ? 'border-[var(--gold)] bg-cream text-[var(--gold)]'
                              : 'border-beige-dark bg-beige text-green-mid'
                        }`}
                      >
                        {isPassed ? (
                          <Check className="h-5 w-5" strokeWidth={3} />
                        ) : isWatched ? (
                          <CirclePlay className="h-5 w-5" />
                        ) : (
                          <span className="text-sm font-semibold">{index + 1}</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold text-green">{course.title}</span>
                        <span className="mt-1 block text-[13px] leading-5 text-text-muted">{course.summary}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3.5 w-3.5" />
                            {course.duration}
                          </span>
                          <span>{course.points} pts</span>
                          <span
                            className={`font-semibold ${
                              isPassed
                                ? 'text-green-mid'
                                : isNext || isWatched
                                  ? 'text-[var(--gold)]'
                                  : 'text-text-muted'
                            }`}
                          >
                            {state}
                          </span>
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-green-mid transition-transform group-hover:translate-x-1"
                      >
                        {course.external ? (
                          <ExternalLink className="h-4 w-4" />
                        ) : isPassed ? (
                          <BookOpen className="h-5 w-5" />
                        ) : (
                          <ArrowRight className="h-5 w-5" />
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
