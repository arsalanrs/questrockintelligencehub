'use client';

import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import {
  LOAN_PROGRAMS,
  LOAN_PURPOSES,
  checklistItems,
  type ChecklistAudience,
  type LoanProgram,
  type LoanPurpose,
} from '@/lib/lo-checklists';

export function LoanSubmissionChecklist({ audience }: { audience: ChecklistAudience }) {
  const [program, setProgram] = useState<LoanProgram>('Conventional');
  const [purpose, setPurpose] = useState<LoanPurpose>('Purchase');
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const items = useMemo(
    () => checklistItems(program, purpose, audience),
    [program, purpose, audience],
  );
  const key = `${audience}:${program}:${purpose}`;
  const forLo = audience === 'lo';

  function toggle(item: string) {
    const id = `${key}:${item}`;
    setChecked((current) => ({ ...current, [id]: !current[id] }));
  }

  function printList() {
    window.print();
  }

  return (
    <div className="space-y-5">
      <div className="print:hidden grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
            Loan Program
          </span>
          <select
            value={program}
            onChange={(event) => setProgram(event.target.value as LoanProgram)}
            className="min-h-12 w-full rounded-[14px] border border-[var(--border-card)] bg-white px-3 text-sm text-green"
          >
            {LOAN_PROGRAMS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
            Loan Purpose
          </span>
          <select
            value={purpose}
            onChange={(event) => setPurpose(event.target.value as LoanPurpose)}
            className="min-h-12 w-full rounded-[14px] border border-[var(--border-card)] bg-white px-3 text-sm text-green"
          >
            {LOAN_PURPOSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="print:hidden flex flex-wrap gap-3">
        <button
          type="button"
          onClick={printList}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-4 text-sm font-semibold text-white hover:bg-green-mid"
        >
          <Printer className="h-4 w-4" />
          Print
        </button>
        <button
          type="button"
          onClick={printList}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-card)] bg-white px-4 text-sm font-semibold text-green hover:bg-green-pale"
        >
          Save as PDF
        </button>
        <p className="self-center text-xs text-text-muted">
          Save as PDF uses the print dialog — choose “Save as PDF” as the destination.
        </p>
      </div>

      <section className="rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
            {forLo ? 'LO submission checklist' : 'Processing submission checklist'}
          </p>
          <h2 className="font-display mt-2 text-2xl text-green">
            {program} · {purpose}
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            {forLo
              ? 'Shorter list for sales. Processing keeps the full file list.'
              : 'Full document set for the file. Check items as you collect them.'}
          </p>
        </div>
        <ul className="m-0 list-none space-y-0 p-0 text-left">
          {items.map((item) => {
            const id = `${key}:${item}`;
            return (
              <li key={id} className="text-left">
                <label className="flex cursor-pointer items-start gap-3 rounded-[12px] px-2 py-0.5 hover:bg-cream">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[id])}
                    onChange={() => toggle(item)}
                    className="mt-0.5 h-4 w-4 accent-[var(--green)]"
                  />
                  <span className={`text-left text-sm leading-tight ${checked[id] ? 'text-text-muted line-through' : 'text-green'}`}>
                    {item}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
