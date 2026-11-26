'use client';

import { useState } from 'react';
import { emptyEquipment, type UniversityEquipment } from '@/lib/university';
import { useUniversityProgress } from '@/components/UniversityProgress';

export function UniversityEquipment({
  unlocked,
  saveLabel,
}: {
  unlocked: boolean;
  saveLabel?: string;
}) {
  const { progress, post } = useUniversityProgress();
  const saved = progress.equipment;
  const [draft, setDraft] = useState<UniversityEquipment>(saved ?? emptyEquipment());
  const [osGuide, setOsGuide] = useState<'windows' | 'mac'>(
    saved?.os === 'mac' ? 'mac' : 'windows',
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof UniversityEquipment>(key: K, value: UniversityEquipment[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    if (!unlocked) return;
    if (draft.hasComputer) {
      if (!draft.os || !draft.model.trim() || !draft.ram.trim()) {
        setError('Tell us the system, the computer name or model, and the RAM. That is enough to start.');
        return;
      }
    }
    setSaving(true);
    setError(null);
    try {
      await post({
        type: 'submit-equipment',
        equipment: {
          ...draft,
          model: draft.model.trim(),
          processor: draft.processor.trim(),
          ram: draft.ram.trim(),
          storage: draft.storage.trim(),
          notes: draft.notes.trim(),
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Try once more.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm font-light leading-relaxed text-text-muted">
        We look at what you already have before anyone checks out a laptop. Type what you see on the
        About screen — or tell us you do not have a computer.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update('hasComputer', true)}
          className={`min-h-11 rounded-full px-4 text-sm font-medium ${
            draft.hasComputer ? 'bg-green text-white' : 'border border-[var(--border-card)] bg-white text-green'
          }`}
        >
          I have a computer
        </button>
        <button
          type="button"
          onClick={() => update('hasComputer', false)}
          className={`min-h-11 rounded-full px-4 text-sm font-medium ${
            !draft.hasComputer ? 'bg-green text-white' : 'border border-[var(--border-card)] bg-white text-green'
          }`}
        >
          I do not have one
        </button>
      </div>

      {draft.hasComputer ? (
        <>
          <div className="flex flex-wrap gap-2">
            <GuideTab active={osGuide === 'windows'} onClick={() => setOsGuide('windows')}>
              Windows
            </GuideTab>
            <GuideTab active={osGuide === 'mac'} onClick={() => setOsGuide('mac')}>
              Mac
            </GuideTab>
          </div>
          {osGuide === 'windows' ? <WindowsGuide /> : <MacGuide />}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
                This computer is
              </span>
              <select
                value={draft.os}
                onChange={(event) => update('os', event.target.value as UniversityEquipment['os'])}
                className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
              >
                <option value="">Select…</option>
                <option value="windows">Windows</option>
                <option value="mac">Mac</option>
                <option value="other">Something else</option>
              </select>
            </label>
            <Field
              label="Computer name or model"
              placeholder="e.g. DESKTOP-7K2 or MacBook Pro 14"
              value={draft.model}
              onChange={(value) => update('model', value)}
            />
            <Field
              label="Installed RAM"
              placeholder="e.g. 16 GB"
              value={draft.ram}
              onChange={(value) => update('ram', value)}
            />
            <Field
              label="Processor"
              placeholder="e.g. Intel i7 or Apple M2"
              value={draft.processor}
              onChange={(value) => update('processor', value)}
            />
            <Field
              label="Storage"
              placeholder="e.g. 512 GB"
              value={draft.storage}
              onChange={(value) => update('storage', value)}
            />
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
                Anything else we should know
              </span>
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(event) => update('notes', event.target.value)}
                placeholder="Personal laptop, needs a monitor, etc."
                className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
              />
            </label>
          </div>
        </>
      ) : (
        <p className="rounded-[14px] bg-green-pale px-4 py-3 text-sm text-green">
          We will see that you need a computer. No checkout form yet — this is just so we know.
        </p>
      )}

      {saved ? (
        <p className="text-sm font-medium text-green">
          {saved.hasComputer
            ? `Saved: ${saved.model || 'computer'} · ${saved.ram || 'RAM not listed'}.`
            : 'Saved: needs a computer.'}
        </p>
      ) : null}
      {error ? <p className="text-sm text-[#9b4a4a]">{error}</p> : null}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!unlocked || saving}
          onClick={() => void submit()}
          className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white hover:bg-green-mid disabled:opacity-50"
        >
          {saving ? 'Saving…' : saveLabel ?? (saved ? 'Update and continue' : 'Save and continue')}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
      />
    </label>
  );
}

function GuideTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-full px-4 text-sm font-medium ${
        active ? 'bg-green-pale text-green' : 'border border-[var(--border-card)] bg-white text-text-muted'
      }`}
    >
      {children}
    </button>
  );
}

function WindowsGuide() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <ol className="m-0 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-text-muted">
        <li>Click Start, then open Settings.</li>
        <li>Open System, then About.</li>
        <li>Copy Device name, Processor, and Installed RAM into the boxes.</li>
      </ol>
      <AboutMock
        title="Settings → System → About"
        rows={[
          ['Device name', 'DESKTOP-7K2'],
          ['Processor', 'Intel Core i7'],
          ['Installed RAM', '16.0 GB'],
          ['System type', '64-bit'],
        ]}
      />
    </div>
  );
}

function MacGuide() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <ol className="m-0 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-text-muted">
        <li>Click the Apple menu in the top-left corner.</li>
        <li>Click About This Mac. On newer macOS: System Settings → General → About.</li>
        <li>Copy the Mac model, chip or processor, and memory into the boxes.</li>
      </ol>
      <AboutMock
        title="Apple menu → About This Mac"
        rows={[
          ['Mac', 'MacBook Pro'],
          ['Chip', 'Apple M2'],
          ['Memory', '16 GB'],
          ['Storage', '512 GB'],
        ]}
      />
    </div>
  );
}

function AboutMock({ title, rows }: { title: string; rows: Array<[string, string]> }) {
  return (
    <div className="rounded-[16px] border border-[var(--border-card)] bg-cream px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-green-mid">{title}</p>
      <dl className="mt-3 space-y-2">
        {rows.map(([label, sample]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 text-sm">
            <dt className="text-text-muted">{label}</dt>
            <dd className="m-0 font-medium text-green">{sample}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[12px] text-text-muted">Example only. Type what your screen says.</p>
    </div>
  );
}
