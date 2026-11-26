'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Eye, Loader2 } from 'lucide-react';
import type { InvestorHubLoRosterEntry } from '@/lib/investor-hub-access';
import type { ResolvedHubPersona } from '@/lib/hub-persona';

type HubPersonaSwitcherProps = {
  resolvedPersona: ResolvedHubPersona;
  loRoster: InvestorHubLoRosterEntry[];
  compact?: boolean;
};

async function setPersona(as: string, loEmail?: string) {
  const res = await fetch('/api/hub-persona', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ as, loEmail }),
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(payload.error ?? 'Could not switch view.');
  }
}

async function clearPersona() {
  const res = await fetch('/api/hub-persona', { method: 'DELETE' });
  if (!res.ok) throw new Error('Could not exit preview.');
}

const presetButtons = [
  { as: 'self', label: 'My account' },
  { as: 'loan_officer', label: 'Loan Officer' },
  { as: 'branch_builder', label: 'Branch Builder' },
  { as: 'executive', label: 'Executive' },
] as const;

export function HubPersonaSwitcher({ resolvedPersona, loRoster, compact }: HubPersonaSwitcherProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await action();
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      }
    });
  }

  const activeLabel =
    resolvedPersona.kind === 'self' ? null : resolvedPersona.label.replace(' (LO)', '');

  if (compact) {
    return (
      <div className="relative">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-white/55">
          <Eye className="h-3.5 w-3.5" aria-hidden />
          View as
        </span>
        {activeLabel ? (
          <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
            {activeLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-left backdrop-blur-sm">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/70">
        <Eye className="h-3.5 w-3.5" aria-hidden />
        View Intelligence Hub as
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin text-white/60" aria-hidden /> : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {presetButtons.map((btn) => {
          const active =
            (btn.as === 'self' && resolvedPersona.kind === 'self') ||
            (btn.as === 'loan_officer' && resolvedPersona.kind === 'loan_officer') ||
            (btn.as === 'branch_builder' && resolvedPersona.kind === 'branch_builder') ||
            (btn.as === 'executive' && resolvedPersona.kind === 'executive');
          return (
            <button
              key={btn.as}
              type="button"
              disabled={pending}
              onClick={() => run(() => setPersona(btn.as))}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-60 ${
                active
                  ? 'bg-white text-green shadow-sm'
                  : 'bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>
      {loRoster.length > 0 ? (
        <>
          <p className="mb-1.5 mt-2.5 text-[10px] font-medium uppercase tracking-[0.1em] text-white/50">
            Specific loan officer
          </p>
          <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
            {loRoster.map((lo) => {
              const active = resolvedPersona.kind === 'lo' && resolvedPersona.loEmail === lo.email;
              return (
                <button
                  key={lo.email}
                  type="button"
                  disabled={pending}
                  title={lo.email}
                  onClick={() => run(() => setPersona('lo', lo.email))}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors disabled:opacity-60 ${
                    active
                      ? 'bg-amber-100 text-green'
                      : 'bg-white/10 text-white/90 hover:bg-white/20'
                  }`}
                >
                  {lo.fullName}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
      {resolvedPersona.kind !== 'self' ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(clearPersona)}
          className="mt-2 text-[11px] font-medium text-amber-200 underline-offset-2 hover:underline disabled:opacity-60"
        >
          Exit preview — back to my account
        </button>
      ) : null}
      {error ? <p className="mt-2 text-[11px] text-red-200">{error}</p> : null}
    </div>
  );
}
