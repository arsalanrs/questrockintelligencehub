import Link from 'next/link';
import { Lock, Unlock } from 'lucide-react';
import { TrainingDeskDownloads } from '@/components/TrainingDeskDownloads';
import { UniversityGate } from '@/components/UniversityGate';
import { UniversityShell } from '@/components/UniversityShell';
import { tracks } from '@/lib/university';

export const metadata = {
  title: 'Training — QuestRock University',
  description: 'Sales and operations. Open your seat. See what’s next.',
};

export default function UniversityTrainingPage() {
  return (
    <UniversityShell
      kicker="QuestRock University · Training"
      title="Your seat is waiting."
      description="Sales on one side, operations on the other. Open Loan Officer today. The rest of the ladder stays visible so you know what’s next."
      backHref="/university"
      backLabel="← QuestRock University"
    >
      <UniversityGate>
        <div className="space-y-10">
          <TrainingDeskDownloads />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
            {tracks.map((track) => (
              <section key={track.id}>
                <h2 className="font-display text-2xl text-green">{track.name}</h2>
                <p className="mt-1 mb-4 text-sm font-light text-text-muted sm:mb-5">{track.blurb}</p>
                <ul className="m-0 grid list-none gap-2.5 p-0 sm:gap-3">
                  {track.seats.map((seat) => (
                    <li key={seat.id}>
                      <Link
                        href={`/university/training/${track.id}/${seat.id}`}
                        className="flex min-h-[3.5rem] items-start gap-3 rounded-[16px] border border-[var(--border-card)] bg-white p-3.5 no-underline sm:gap-4 sm:p-4 sm:transition-colors sm:hover:border-[rgba(26,60,46,0.18)]"
                      >
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-green-pale text-green-mid">
                          {seat.open ? (
                            <Unlock className="h-4 w-4" strokeWidth={2} />
                          ) : (
                            <Lock className="h-4 w-4" strokeWidth={2} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-green">{seat.name}</span>
                          <span className="mt-0.5 block text-[13px] font-light leading-snug text-text-muted">
                            {seat.teaser}
                          </span>
                        </span>
                        <span className="shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-green-mid">
                          {seat.open ? 'Open' : 'Soon'}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </UniversityGate>
    </UniversityShell>
  );
}
