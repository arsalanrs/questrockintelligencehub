'use client';

import Link from 'next/link';
import { orientationComplete } from '@/lib/university';
import { useUniversityProgress } from '@/components/UniversityProgress';

export function UniversityGate({ children }: { children: React.ReactNode }) {
  const { progress } = useUniversityProgress();

  if (!orientationComplete(progress)) {
    return (
      <div className="rounded-[18px] border border-[var(--line)] bg-white p-6 sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">Learning is locked</p>
        <h2 className="font-display mt-2 text-2xl text-green">Finish Orientation first</h2>
        <p className="mt-2 max-w-xl text-sm font-light leading-relaxed text-text-muted">
          Finish Orientation — tools, team, your computer, then confirm — and these lessons open.
        </p>
        <Link
          href="/university/orientation"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-green px-5 py-3 text-sm font-semibold text-white no-underline hover:bg-green-mid"
        >
          Take me there
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
