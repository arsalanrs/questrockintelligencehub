'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { orientationComplete } from '@/lib/university';
import {
  LEGACY_ORIENTATION_IDS,
  ORIENTATION_SECTIONS,
  orientationTeam,
  orientationTools,
  toolProgressId,
} from '@/lib/university-orientation';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { UniversityEquipment } from '@/components/UniversityEquipment';
import { UniversityTeam } from '@/components/UniversityTeam';
import { UniversityTools } from '@/components/UniversityTools';

export function UniversityProfile() {
  const { progress } = useUniversityProgress();
  const legacyDone = LEGACY_ORIENTATION_IDS.every((id) => progress.orientation.includes(id));
  const toolsSaved =
    progress.orientation.includes(ORIENTATION_SECTIONS.tools) ||
    legacyDone ||
    orientationTools.some((tool) => progress.orientation.includes(toolProgressId(tool.id)));
  const teamSaved = progress.orientation.includes(ORIENTATION_SECTIONS.team) || legacyDone;
  const computerSaved = Boolean(progress.equipment) || progress.orientation.includes(ORIENTATION_SECTIONS.equipment);
  const complete = orientationComplete(progress);
  const checkedTools = orientationTools.filter((tool) =>
    progress.orientation.includes(toolProgressId(tool.id)),
  );

  return (
    <div className="flex flex-1 flex-col gap-8">
      <section className="rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">Tools</p>
            <h2 className="font-display mt-2 text-2xl text-green">Your apps</h2>
            <p className="mt-2 text-sm font-light text-text-muted">
              {toolsSaved
                ? `${checkedTools.length} of ${orientationTools.length} checked. Tap a box to change it.`
                : 'Nothing saved yet. Start Orientation to add your apps.'}
            </p>
          </div>
          {!toolsSaved ? (
            <Link
              href="/university/orientation"
              className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white no-underline hover:bg-green-mid"
            >
              Start Orientation
            </Link>
          ) : null}
        </div>
        {toolsSaved ? (
          <div className="mt-6">
            <UniversityTools />
          </div>
        ) : null}
      </section>

      <section className="rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">Computer</p>
        <h2 className="font-display mt-2 text-2xl text-green">Your computer</h2>
        {computerSaved ? (
          <div className="mt-5">
            <UniversityEquipment unlocked saveLabel="Save changes" />
          </div>
        ) : teamSaved ? (
          <div className="mt-5">
            <p className="mb-4 text-sm font-light text-text-muted">
              You have not saved a computer yet. Add it here or finish that step in Orientation.
            </p>
            <UniversityEquipment unlocked saveLabel="Save changes" />
          </div>
        ) : (
          <p className="mt-3 text-sm font-light text-text-muted">
            Your computer is saved here after you pass Meet your team in Orientation.
          </p>
        )}
      </section>

      <section className="rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">Team</p>
        <h2 className="font-display mt-2 text-2xl text-green">People you have met</h2>
        {teamSaved ? (
          <>
            <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
              {orientationTeam.map((person) => (
                <li
                  key={person.id}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-green-pale px-3 text-sm text-green"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {person.firstName} {person.lastName}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <UniversityTeam />
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm font-light text-text-muted">
            After you meet the team in Orientation, their cards stay here.
          </p>
        )}
      </section>

      <section className="rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">Status</p>
        <h2 className="font-display mt-2 text-2xl text-green">Orientation</h2>
        <p className="mt-3 text-sm font-light text-text-muted">
          {complete
            ? 'Confirmed. Training is open. You can still edit tools and your computer above.'
            : 'Finish Orientation when you are ready. What you already saved stays here.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/university/orientation"
            className="inline-flex min-h-11 items-center rounded-[14px] border border-[var(--border-card)] bg-white px-5 text-sm font-medium text-green-mid no-underline"
          >
            {complete ? 'Review Orientation' : 'Continue Orientation'}
          </Link>
          {complete ? (
            <Link
              href="/university/training"
              className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white no-underline hover:bg-green-mid"
            >
              Start Training
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
