'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { orientationComplete } from '@/lib/university';
import {
  LEGACY_ORIENTATION_IDS,
  ORIENTATION_SECTIONS,
  toolsComplete,
} from '@/lib/university-orientation';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { UniversityTeam } from '@/components/UniversityTeam';
import { UniversityEquipment } from '@/components/UniversityEquipment';
import { UniversityTools } from '@/components/UniversityTools';

const STEPS = [
  { id: 'tools' as const, label: 'Tools', title: 'Set up your tools.', blurb: 'Start with your apps. Check each one off, then continue.' },
  { id: 'team' as const, label: 'Team', title: 'Meet your team.', blurb: 'Key people you will work with. An organization chart comes later.' },
  { id: 'equipment' as const, label: 'Computer', title: 'Your computer.', blurb: 'Tell us what you already have. If you do not have one, we will see that.' },
  { id: 'confirm' as const, label: 'Confirm', title: 'Confirm your setup.', blurb: 'Make sure everything works before you get started.' },
];

type StageId = (typeof STEPS)[number]['id'];

export function UniversityOrientation() {
  const { progress, setProgress, post } = useUniversityProgress();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [viewing, setViewing] = useState<StageId | null>(null);

  const legacyDone = LEGACY_ORIENTATION_IDS.every((id) => progress.orientation.includes(id));
  const toolsDone = toolsComplete(progress.orientation) || legacyDone;
  const sectionTools = progress.orientation.includes(ORIENTATION_SECTIONS.tools) || legacyDone;
  const sectionTeam = progress.orientation.includes(ORIENTATION_SECTIONS.team) || legacyDone;
  const sectionEquipment = progress.orientation.includes(ORIENTATION_SECTIONS.equipment);
  const sectionConfirm = progress.orientation.includes(ORIENTATION_SECTIONS.confirm);
  const complete = orientationComplete(progress);

  const unlocked: Record<StageId, boolean> = {
    tools: true,
    team: sectionTools,
    equipment: sectionTeam,
    confirm: sectionEquipment,
  };
  const done: Record<StageId, boolean> = {
    tools: sectionTools,
    team: sectionTeam,
    equipment: sectionEquipment,
    confirm: sectionConfirm,
  };

  const stage: StageId = !sectionTools
    ? 'tools'
    : !sectionTeam
      ? 'team'
      : !sectionEquipment
        ? 'equipment'
        : 'confirm';
  const display = viewing && unlocked[viewing] ? viewing : stage;
  const reviewing = done[display] && display !== stage;
  const step = STEPS.find((item) => item.id === display) ?? STEPS[0];
  const stepNumber = STEPS.findIndex((item) => item.id === display) + 1;
  const doneCount = STEPS.filter((item) => done[item.id]).length;

  async function toggle(id: string) {
    setError(null);
    setPending(id);
    const has = progress.orientation.includes(id);
    const orientation = has
      ? progress.orientation.filter((item) => item !== id)
      : progress.orientation.concat(id);
    setProgress({ ...progress, orientation });
    try {
      await post({ type: 'toggle-orientation', itemId: id });
    } catch (err) {
      setProgress(progress);
      setError(err instanceof Error ? err.message : 'Could not save. Try once more.');
    } finally {
      setPending(null);
    }
  }

  async function completeSection(id: string) {
    if (progress.orientation.includes(id)) {
      setViewing(null);
      return;
    }
    await toggle(id);
    setViewing(null);
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="sticky top-[72px] z-20 -mx-4 mb-6 border-b border-[var(--border)] bg-[var(--beige)]/95 px-4 py-3 backdrop-blur-sm sm:-mx-0 sm:px-0">
        <div className="mb-3 h-1 overflow-hidden rounded-full bg-beige-dark">
          <div
            className="h-full rounded-full bg-green-light transition-[width] duration-300"
            style={{ width: `${(doneCount / STEPS.length) * 100}%` }}
          />
        </div>
        <p className="mb-3 text-sm font-medium text-green-mid">
          {complete
            ? 'All set. Edit a step anytime, or open My Profile.'
            : reviewing
              ? `Editing ${step.label} · Step ${stepNumber} of 4`
              : `Step ${stepNumber} of 4 — ${step.label}`}
        </p>
        <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
          {STEPS.map((item, index) => {
            const currentStep = item.id === display;
            const finished = done[item.id];
            const locked = !unlocked[item.id];
            const className = `inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium ${
              currentStep
                ? 'bg-green text-white'
                : finished
                  ? 'bg-green-pale text-green'
                  : locked
                    ? 'bg-white text-text-muted'
                    : 'bg-white text-green'
            }`;
            const label = (
              <>
                {finished ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : locked ? <Lock className="h-3.5 w-3.5" /> : null}
                {index + 1} {item.label}
              </>
            );
            return (
              <li key={item.id}>
                {locked ? (
                  <span className={className}>{label}</span>
                ) : (
                  <button type="button" onClick={() => setViewing(item.id)} className={className}>
                    {label}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
        QuestRock University · Orientation
      </p>
      <h1 className="font-display mt-2 text-[1.75rem] font-medium leading-[1.15] text-green sm:text-4xl">
        {step.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base font-light leading-relaxed text-text-muted">
        {reviewing ? 'Saved on your profile. Change anything here, then keep going.' : step.blurb}
      </p>

      <div className="mt-8 flex-1">
        {display === 'tools' ? (
          <UniversityTools
            continueLabel={sectionTools ? 'Save changes' : 'Save and continue'}
            continueDisabled={!toolsDone}
            continuePending={pending === ORIENTATION_SECTIONS.tools}
            onContinue={() => completeSection(ORIENTATION_SECTIONS.tools)}
          />
        ) : null}

        {display === 'team' ? (
          <div>
            <UniversityTeam />
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              {reviewing ? (
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="inline-flex min-h-11 items-center rounded-[14px] border border-[var(--border-card)] bg-white px-5 text-sm font-medium text-green-mid"
                >
                  Back to current step
                </button>
              ) : null}
              <button
                type="button"
                disabled={pending === ORIENTATION_SECTIONS.team}
                onClick={() => completeSection(ORIENTATION_SECTIONS.team)}
                className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white hover:bg-green-mid disabled:opacity-50"
              >
                {sectionTeam ? 'Save changes' : 'Save and continue'}
              </button>
            </div>
          </div>
        ) : null}

        {display === 'equipment' ? (
          <UniversityEquipment
            unlocked={sectionTeam}
            saveLabel={sectionEquipment ? 'Save changes' : 'Save and continue'}
          />
        ) : null}

        {display === 'confirm' ? (
          <div className="max-w-xl">
            <p className="text-base font-light leading-relaxed text-text-muted">
              Apps installed, team introduced, computer noted. If something would not open, tap IT
              Support in the top bar — then come back and confirm.
            </p>
            {complete ? (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <p className="m-0 text-sm font-medium text-green">Nice. Training is open.</p>
                <Link
                  href="/university/profile"
                  className="inline-flex min-h-11 items-center justify-center rounded-[14px] border border-[var(--border-card)] bg-white px-5 text-sm font-medium text-green-mid no-underline"
                >
                  My Profile
                </Link>
                <Link
                  href="/university/training"
                  className="inline-flex min-h-11 items-center justify-center rounded-[14px] bg-green px-5 text-sm font-medium text-white no-underline hover:bg-green-mid"
                >
                  Start Training
                </Link>
              </div>
            ) : (
              <button
                type="button"
                disabled={!sectionEquipment || pending === ORIENTATION_SECTIONS.confirm}
                onClick={() => completeSection(ORIENTATION_SECTIONS.confirm)}
                className="mt-6 inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white hover:bg-green-mid disabled:opacity-50"
              >
                Confirm and open Training
              </button>
            )}
            <p className="mt-10 text-sm font-light text-text-muted">
              Later: Ready for Day 1 — your profile card, Blinq, numbers, and licenses.
            </p>
          </div>
        ) : null}
      </div>

      {error ? <p className="mt-4 text-sm text-[#9b4a4a]">{error}</p> : null}
    </div>
  );
}
