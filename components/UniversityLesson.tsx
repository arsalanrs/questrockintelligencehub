'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Clock3,
  ListChecks,
  LockKeyhole,
  PanelRightClose,
  PanelRightOpen,
  Play,
} from 'lucide-react';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { coursePassed, loCourses, loLessonGroups, type UniversityCourse } from '@/lib/university';

/** Hide splice/keyframe flashes of the pre-restyle master at the file head and tail. */
const MEDIA_IN = 0.4;
const MEDIA_OUT = 0.55;

export function UniversityLesson({
  course,
  mediaUrl,
  youtubeId,
}: {
  course: UniversityCourse;
  mediaUrl?: string;
  youtubeId?: string;
}) {
  const questions = course.questions ?? [];
  const { progress, post } = useUniversityProgress();
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [qIndex, setQIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(true);

  const watched = progress.watched.includes(course.id);
  const result = progress.completed[course.id] ?? null;
  const passed = coursePassed(progress, course.id);
  const courseIndex = loCourses.findIndex((item) => item.id === course.id);
  const later = courseIndex >= 0 ? loCourses.slice(courseIndex + 1) : [];
  const nextCourse = later.find((item) => !item.external && !coursePassed(progress, item.id));
  const nextInOrder = later.find((item) => !item.external);
  const nextPlayable = nextCourse ?? nextInOrder;
  const completedCount = loCourses.filter((item) => coursePassed(progress, item.id)).length;
  const playlistProgress = loCourses.length ? Math.round((completedCount / loCourses.length) * 100) : 0;
  const lessonNumber = courseIndex >= 0 ? courseIndex + 1 : '—';

  async function save(body: object) {
    setSaving(true);
    setError(null);
    try {
      await post(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Try once more.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-card)] bg-white px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-green-mid">
          <span className="inline-flex items-center gap-1.5">
            <CirclePlay className="h-4 w-4" />
            Lesson {lessonNumber} of {loCourses.length}
          </span>
          <span className="h-1 w-1 rounded-full bg-green-accent" />
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-4 w-4" />
            {course.duration}
          </span>
        </div>
        <Link
          href="/university/training/sales/loan-officer"
          className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-green-mid no-underline hover:underline"
        >
          <ListChecks className="h-4 w-4" />
          All classes
        </Link>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-card)] bg-white px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold text-green">
          Class playlist · {completedCount}/{loCourses.length} passed
        </span>
        <button
          type="button"
          onClick={() => setPlaylistOpen((current) => !current)}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-green-pale px-3 text-sm font-semibold text-green"
          aria-expanded={playlistOpen}
          aria-controls="university-class-playlist"
        >
          {playlistOpen ? 'Hide' : 'Show'} classes
        </button>
      </div>

      <div
        className={`grid items-start gap-5 ${
          playlistOpen ? 'lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_355px]' : ''
        }`}
      >
        <div className="min-w-0 space-y-5">
          <h1 className="font-display text-2xl text-green sm:text-3xl">{course.title}</h1>
          <LessonMedia
            src={mediaUrl}
            youtubeId={youtubeId}
            failed={mediaFailed}
            onFailed={() => setMediaFailed(true)}
            onFinished={() => {
              if (!watched) void save({ type: 'mark-watched', courseId: course.id });
            }}
            onMarkWatched={() => {
              if (!watched) void save({ type: 'mark-watched', courseId: course.id });
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-2xl text-sm font-light leading-relaxed text-text-muted">{course.summary}</p>
            {passed ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-green-pale px-3 py-2 text-xs font-semibold text-green-mid">
                <Check className="h-4 w-4" /> Class passed
              </span>
            ) : watched ? (
              <span className="rounded-full bg-cream px-3 py-2 text-xs font-semibold text-[var(--gold)]">
                Watched · Quiz pending
              </span>
            ) : null}
          </div>
          {error ? <p className="text-sm text-[#9b4a4a]">{error}</p> : null}

          {questions.length > 0 ? (
            <section className="rounded-[22px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
                Knowledge check · {course.points} points
              </p>
              {watched && !passed ? (
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-green-mid">
                    Question {Math.min(qIndex + 1, questions.length)} of {questions.length}
                  </p>
                  <div className="flex gap-1.5" aria-hidden>
                    {questions.map((question, index) => (
                      <span
                        key={question.id}
                        className={`h-1.5 w-8 rounded-full ${index <= qIndex ? 'bg-green-mid' : 'bg-beige-dark'}`}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
              {!watched ? (
                <p className="mt-3 text-sm font-light text-text-muted">
                  Watch all the way through — the check pops open when the credits hit.
                </p>
              ) : (
                <div className="mt-6">
                  {passed ? (
                    <div className="rounded-[18px] border border-green-light/40 bg-green-pale px-5 py-6 sm:px-6">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-mid text-white">
                        <Check className="h-6 w-6" strokeWidth={3} />
                      </span>
                      <h2 className="mt-4 font-display text-2xl text-green">Class passed!</h2>
                      <p className="mt-2 text-sm leading-6 text-green">
                        {progress.certs.includes('loan-officer')
                          ? `Your Loan Officer certificate is saved. ${progress.pointsTotal} total points earned.`
                          : `You earned ${result?.points ?? 0} points. Your progress is saved.`}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        {nextCourse ? (
                          <Link
                            href={nextCourse.href}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 text-sm font-semibold text-white no-underline hover:bg-green-mid"
                          >
                            Next class: {nextCourse.title}
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        ) : nextInOrder ? (
                          <Link
                            href={nextInOrder.href}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 text-sm font-semibold text-white no-underline hover:bg-green-mid"
                          >
                            Review next class
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        ) : null}
                        <Link
                          href="/university/training/sales/loan-officer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-green-light/40 bg-white px-5 text-sm font-semibold text-green no-underline hover:bg-green-pale"
                        >
                          All classes
                        </Link>
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const question = questions[Math.min(qIndex, questions.length - 1)];
                      const last = qIndex >= questions.length - 1;
                      const chosen = picks[question.id];
                      return (
                        <div>
                          <p className="font-display text-2xl leading-snug text-green">{question.prompt}</p>
                          <div className="mt-5 space-y-2">
                            {question.choices.map((choice, choiceIndex) => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() =>
                                  setPicks((current) => ({ ...current, [question.id]: choiceIndex }))
                                }
                                className={`w-full rounded-[16px] border px-4 py-3.5 text-left text-sm ${
                                  chosen === choiceIndex
                                    ? 'border-green bg-green-pale text-green'
                                    : 'border-[var(--border-card)] bg-cream text-text-dark'
                                }`}
                              >
                                {choice}
                              </button>
                            ))}
                          </div>
                          {result ? (
                            <p className="mt-4 text-sm text-text-muted">
                              {result.score} of {questions.length}. Two of three passes.
                            </p>
                          ) : null}
                          <div className="mt-6 flex items-center gap-4">
                            {qIndex > 0 ? (
                              <button
                                type="button"
                                onClick={() => setQIndex((i) => i - 1)}
                                className="text-sm text-text-muted"
                              >
                                Back
                              </button>
                            ) : null}
                            <button
                              type="button"
                              disabled={chosen === undefined || saving}
                              onClick={() => {
                                if (!last) setQIndex((i) => i + 1);
                                else void save({ type: 'submit-quiz', courseId: course.id, picks });
                              }}
                              className="min-h-11 rounded-[14px] bg-green px-5 text-sm font-medium text-white disabled:opacity-40"
                            >
                              {last ? (result ? 'Try again' : 'See result') : 'Next'}
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </section>
          ) : null}
        </div>

        <aside
          id="university-class-playlist"
          className={`${playlistOpen ? 'block' : 'hidden'} min-w-0 lg:sticky lg:top-6`}
          aria-label="Loan Officer class playlist"
        >
          <div className="overflow-hidden rounded-[22px] border border-[var(--border-card)] bg-white shadow-[0_8px_24px_rgba(26,60,46,0.04)]">
            <div className="border-b border-[var(--border-card)] px-5 py-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-green-mid">Your classroom</p>
                  <h2 className="mt-1 font-display text-xl text-green">Loan Officer classes</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPlaylistOpen(false)}
                  className="hidden rounded-lg p-2 text-green-mid hover:bg-green-pale lg:inline-flex"
                  aria-label="Collapse playlist"
                  title="Collapse playlist"
                >
                  <PanelRightClose className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 flex justify-between text-xs text-text-muted">
                <span>
                  {completedCount} of {loCourses.length} passed
                </span>
                <span>{playlistProgress}%</span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-beige-dark"
                role="progressbar"
                aria-label="Classes passed"
                aria-valuenow={completedCount}
                aria-valuemin={0}
                aria-valuemax={loCourses.length}
              >
                <div
                  className="h-full rounded-full bg-green-mid transition-all"
                  style={{ width: `${playlistProgress}%` }}
                />
              </div>
            </div>
            <div className="max-h-[min(68vh,700px)] overflow-y-auto overscroll-contain px-3 py-3">
              {loLessonGroups.map((group) => {
                const items = loCourses.filter((item) => item.group === group.id);
                if (!items.length) return null;
                return (
                  <div key={group.id} className="mb-4 last:mb-0">
                    <h3 className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-green-mid">
                      {group.title}
                    </h3>
                    <div className="space-y-1">
                      {items.map((item) => {
                        const active = item.id === course.id;
                        const done = coursePassed(progress, item.id);
                        const seen = progress.watched.includes(item.id);
                        const marker = (
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              done
                                ? 'bg-green-mid text-white'
                                : active
                                  ? 'bg-green text-white'
                                  : seen
                                    ? 'bg-cream text-[var(--gold)]'
                                    : 'bg-beige text-green-mid'
                            }`}
                          >
                            {done ? (
                              <Check className="h-4 w-4" strokeWidth={3} />
                            ) : active ? (
                              <Play className="h-3.5 w-3.5" fill="currentColor" />
                            ) : item.external ? (
                              <LockKeyhole className="h-3.5 w-3.5" />
                            ) : (
                              <span className="text-xs font-semibold">{loCourses.indexOf(item) + 1}</span>
                            )}
                          </span>
                        );
                        const label = (
                          <>
                            {marker}
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-semibold leading-snug">{item.title}</span>
                              <span className="mt-1 block text-[11px] font-normal opacity-70">
                                {done
                                  ? 'Passed'
                                  : seen
                                    ? 'Watched · quiz pending'
                                    : active
                                      ? 'Current class'
                                      : item.duration}
                              </span>
                            </span>
                            {active ? (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-green-mid" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />
                            )}
                          </>
                        );
                        return item.external ? (
                          <div key={item.id} className="flex items-center gap-2 rounded-xl px-3 py-3 text-text-muted">
                            {label}
                          </div>
                        ) : (
                          <Link
                            key={item.id}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={`flex min-h-14 items-center gap-2 rounded-xl px-3 py-3 no-underline transition-colors ${
                              active
                                ? 'border border-green-light/40 bg-green-pale text-green'
                                : 'text-green hover:bg-beige'
                            }`}
                          >
                            {label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-[var(--border-card)] p-3">
              {passed && nextPlayable ? (
                <Link
                  href={nextPlayable.href}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green px-3 text-center text-xs font-semibold text-white no-underline hover:bg-green-mid"
                >
                  Next class
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/university/training/sales/loan-officer"
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-pale px-3 text-xs font-semibold text-green no-underline hover:bg-beige-dark"
                >
                  View all classes
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>

      {!playlistOpen ? (
        <button
          type="button"
          onClick={() => setPlaylistOpen(true)}
          className="hidden min-h-11 items-center gap-2 rounded-xl border border-[var(--border-card)] bg-white px-4 text-sm font-semibold text-green lg:inline-flex"
        >
          <PanelRightOpen className="h-4 w-4" />
          Show class playlist
        </button>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-card)] pt-5">
        <Link
          href="/university/training/sales/loan-officer"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-green-mid no-underline hover:underline"
        >
          <ChevronLeft className="h-4 w-4" /> Back to classes
        </Link>
        {passed && nextCourse ? (
          <Link
            href={nextCourse.href}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 text-sm font-semibold text-white no-underline hover:bg-green-mid"
          >
            Next class
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function LessonMedia({
  src,
  youtubeId,
  failed,
  onFailed,
  onFinished,
  onMarkWatched,
}: {
  src?: string;
  youtubeId?: string;
  failed: boolean;
  onFailed: () => void;
  onFinished: () => void;
  onMarkWatched: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishedRef = useRef(false);
  const [cover, setCover] = useState(true);

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setCover(true);
    const video = videoRef.current;
    if (video && !video.paused) video.pause();
    onFinished();
  }

  function clampWindow(video: HTMLVideoElement) {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    if (video.currentTime < MEDIA_IN) {
      video.currentTime = MEDIA_IN;
      return;
    }
    if (duration > MEDIA_IN + MEDIA_OUT && video.currentTime >= duration - MEDIA_OUT) {
      finish();
    }
  }

  if (youtubeId) {
    return (
      <div className="-mx-4 overflow-hidden sm:mx-0 sm:rounded-[22px] sm:border sm:border-[var(--border-card)]">
        <div className="aspect-video w-full bg-black">
          <iframe
            title={youtubeId}
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="border-t border-[var(--border-card)] bg-white px-4 py-3 sm:px-5">
          <p className="text-xs text-text-muted">
            Hosted on YouTube. When you finish the video, mark it complete to unlock the knowledge check.
          </p>
          <button
            type="button"
            onClick={onMarkWatched}
            className="mt-2 inline-flex min-h-10 items-center rounded-xl bg-green px-4 text-sm font-semibold text-white hover:bg-green-mid"
          >
            Mark video complete
          </button>
        </div>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div className="-mx-4 overflow-hidden bg-beige sm:mx-0 sm:rounded-[22px] sm:border sm:border-[var(--border-card)]">
        <div className="flex aspect-video flex-col items-center justify-center px-6 text-center sm:px-8">
          <p className="font-display text-2xl text-green">Video coming soon</p>
          <p className="mt-2 max-w-md text-sm font-light text-text-muted">
            This class keeps its outline and quiz — Nikk is moving the lesson to YouTube. Check back after
            the embed is linked, or use IT Support if you need the old file.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative -mx-4 overflow-hidden bg-green sm:mx-0 sm:rounded-[22px] sm:border sm:border-[var(--border-card)] sm:shadow-[0_8px_24px_rgba(26,60,46,0.06)]">
      <video
        ref={videoRef}
        className="aspect-video w-full bg-green"
        controls
        playsInline
        preload="metadata"
        src={src}
        onLoadedMetadata={(event) => {
          finishedRef.current = false;
          event.currentTarget.currentTime = MEDIA_IN;
        }}
        onSeeked={(event) => {
          if (event.currentTarget.currentTime >= MEDIA_IN) setCover(false);
        }}
        onPlay={(event) => clampWindow(event.currentTarget)}
        onTimeUpdate={(event) => clampWindow(event.currentTarget)}
        onEnded={finish}
        onError={onFailed}
      >
        Your browser cannot play this lesson.
      </video>
      {cover ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 bottom-14 flex items-center justify-center bg-green"
          aria-hidden
        >
          <span className="h-16 w-16 rounded-full border-2 border-white/30" />
        </div>
      ) : null}
    </div>
  );
}
