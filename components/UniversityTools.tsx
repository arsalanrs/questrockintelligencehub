'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Monitor, Smartphone } from 'lucide-react';
import {
  orientationTools,
  toolProgressId,
  toolsComplete,
  type OrientationStoreLink,
  type OrientationTool,
} from '@/lib/university-orientation';
import { useUniversityProgress } from '@/components/UniversityProgress';
import { UniversityQr } from '@/components/UniversityQr';

export function UniversityTools({
  continueLabel,
  onContinue,
  continueDisabled,
  continuePending,
}: {
  continueLabel?: string;
  onContinue?: () => void;
  continueDisabled?: boolean;
  continuePending?: boolean;
}) {
  const { progress, setProgress, post } = useUniversityProgress();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState(orientationTools[0].id);

  const current = orientationTools.find((tool) => tool.id === activeTool) ?? orientationTools[0];
  const currentIndex = orientationTools.findIndex((tool) => tool.id === current.id);
  const nextTool = orientationTools[currentIndex + 1];
  const checkedTools = orientationTools.filter((tool) =>
    progress.orientation.includes(toolProgressId(tool.id)),
  ).length;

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

  return (
    <div>
      <p className="mb-3 text-sm text-text-muted">
        {checkedTools} of {orientationTools.length} apps
        {toolsComplete(progress.orientation) ? ' · Saved' : ''}
      </p>
      <div className="mb-6 flex flex-wrap gap-2">
        {orientationTools.map((tool) => {
          const checked = progress.orientation.includes(toolProgressId(tool.id));
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                tool.id === current.id
                  ? 'border-green bg-green text-white'
                  : checked
                    ? 'border-green-light bg-green-pale text-green'
                    : 'border-[var(--border-card)] bg-white text-text-dark'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                  checked ? 'border-green-light bg-green-light text-white' : 'border-current'
                }`}
              >
                {checked ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
              </span>
              {tool.name}
            </button>
          );
        })}
      </div>
      <ToolCard
        tool={current}
        index={currentIndex}
        checked={progress.orientation.includes(toolProgressId(current.id))}
        saving={pending === toolProgressId(current.id)}
        onCheck={() => toggle(toolProgressId(current.id))}
      />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-text-muted">
          {nextTool ? `Up next ${nextTool.name}` : 'Last app in the list.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {nextTool ? (
            <button
              type="button"
              onClick={() => setActiveTool(nextTool.id)}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-medium text-green-mid"
            >
              Next app →
            </button>
          ) : null}
          {onContinue ? (
            <button
              type="button"
              disabled={continueDisabled || continuePending}
              onClick={onContinue}
              className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white hover:bg-green-mid disabled:opacity-50"
            >
              {continueLabel ?? 'Save and continue'}
            </button>
          ) : null}
        </div>
      </div>
      {error ? <p className="mt-4 text-sm text-[#9b4a4a]">{error}</p> : null}
    </div>
  );
}

function ToolCard({
  tool,
  index,
  checked,
  saving,
  onCheck,
}: {
  tool: OrientationTool;
  index: number;
  checked: boolean;
  saving: boolean;
  onCheck: () => void;
}) {
  return (
    <article className="rounded-[16px] border border-[var(--line)] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-green-pale text-sm font-semibold text-green">
            {toolMark(tool.id)}
          </span>
          <div>
            <h3 className="font-display text-2xl text-green">{tool.name}</h3>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">{tool.tag}</p>
          </div>
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-green-mid">
          {index + 1} of {orientationTools.length}
        </p>
      </div>
      <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-text-muted">{tool.blurb}</p>
      <p className="mt-1 text-xs text-text-muted">{tool.platforms}</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StoreColumn icon={<Monitor className="h-4 w-4" />} title="Computer" hidden={tool.phoneOnly} links={[tool.desktop, tool.web, tool.guide]} />
        <StoreColumn icon={<Smartphone className="h-4 w-4" />} title="iPhone" link={tool.ios} />
        <StoreColumn icon={<Smartphone className="h-4 w-4" />} title="Android" link={tool.android} />
      </div>

      {tool.guide && !tool.phoneOnly ? (
        <Link
          href={tool.guide.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-green-mid no-underline hover:underline"
        >
          {tool.guide.label} →
        </Link>
      ) : null}

      <label className="mt-5 flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border border-[var(--border-card)] bg-cream px-4 py-3 text-sm text-green">
        <input type="checkbox" className="h-4 w-4" checked={checked} disabled={saving} onChange={onCheck} />
        {tool.checkLabel}
      </label>
    </article>
  );
}

function toolMark(id: string) {
  if (id === 'microsoft-365') return '365';
  if (id === 'onedrive') return 'OD';
  if (id === 'lendingpad') return 'LP';
  return orientationTools.find((tool) => tool.id === id)?.name.slice(0, 1) ?? '?';
}

function StoreColumn({
  icon,
  title,
  link,
  links,
  hidden,
}: {
  icon: React.ReactNode;
  title: string;
  link?: OrientationStoreLink;
  links?: Array<OrientationStoreLink | undefined>;
  hidden?: boolean;
}) {
  const usable = (links?.filter(Boolean) as OrientationStoreLink[] | undefined) ?? (link ? [link] : []);
  if (hidden) {
    return (
      <div className="rounded-[14px] border border-dashed border-[var(--border-card)] bg-cream px-4 py-4 text-sm text-text-muted">
        Phone app only
      </div>
    );
  }
  if (!usable.length) {
    return (
      <div className="rounded-[14px] border border-dashed border-[var(--border-card)] bg-cream px-4 py-4 text-sm text-text-muted">
        No {title.toLowerCase()} install
      </div>
    );
  }
  const qr = usable.find((item) => item.href.includes('apps.apple.com') || item.href.includes('play.google.com')) ?? usable[0];
  return (
    <div className="rounded-[14px] border border-[var(--border-card)] bg-cream/50 px-4 py-4">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-green-mid">
        {icon}
        {title}
      </p>
      <div className="space-y-2">
        {usable.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-medium text-green-mid no-underline hover:underline"
          >
            {item.label} →
          </Link>
        ))}
      </div>
      {title !== 'Computer' ? (
        <div className="mt-4">
          <UniversityQr url={qr.href} caption={`Scan with your ${title}`} />
        </div>
      ) : null}
    </div>
  );
}
