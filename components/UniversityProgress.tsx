'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { emptyProgress, type UniversityProgress } from '@/lib/university';

type UniversityProgressContextValue = {
  progress: UniversityProgress;
  setProgress: (next: UniversityProgress) => void;
  post: (body: object) => Promise<UniversityProgress>;
};

const UniversityProgressContext = createContext<UniversityProgressContextValue | null>(null);

export function UniversityProgressProvider({
  initial,
  children,
}: {
  initial: UniversityProgress;
  children: React.ReactNode;
}) {
  const [progress, setProgress] = useState<UniversityProgress>(initial);

  const post = useCallback(async (body: object) => {
    const res = await fetch('/api/university/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { progress?: UniversityProgress; error?: string };
    if (!res.ok || !data.progress) {
      throw new Error(data.error || 'Could not save.');
    }
    setProgress(data.progress);
    return data.progress;
  }, []);

  const value = useMemo(
    () => ({ progress, setProgress, post }),
    [progress, post],
  );

  return (
    <UniversityProgressContext.Provider value={value}>{children}</UniversityProgressContext.Provider>
  );
}

export function useUniversityProgress() {
  const ctx = useContext(UniversityProgressContext);
  if (!ctx) {
    return {
      progress: emptyProgress(),
      setProgress: () => undefined,
      post: async () => emptyProgress(),
    };
  }
  return ctx;
}

export function UniversityStats() {
  const { progress } = useUniversityProgress();
  const certified = progress.certs.includes('loan-officer');
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex min-h-8 items-center rounded-full bg-green-pale px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-green-mid">
        {progress.pointsTotal} pts
      </span>
      {certified ? (
        <span className="inline-flex min-h-8 items-center rounded-full bg-green px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
          LO certified
        </span>
      ) : progress.pointsTotal > 0 ? (
        <span className="hidden min-h-8 items-center rounded-full border border-[var(--border-card)] bg-white px-3 py-1 text-[11px] font-medium text-text-muted sm:inline-flex">
          Keep going
        </span>
      ) : null}
    </div>
  );
}
