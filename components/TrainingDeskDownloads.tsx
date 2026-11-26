import { Download } from 'lucide-react';
import { TRAINING_DOWNLOADS } from '@/lib/training-desk';

export function TrainingDeskDownloads({
  kicker = "Today's training",
  heading = 'Desk Copies',
}: {
  kicker?: string;
  heading?: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        {kicker ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">{kicker}</p>
        ) : null}
        <h2 className={`font-display text-2xl text-green ${kicker ? 'mt-1' : ''}`}>{heading}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">
          QuestRock downloadable resources. Print them or keep them open while you train.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TRAINING_DOWNLOADS.map((file) => (
          <a
            key={file.id}
            href={file.href}
            download={file.fileName}
            className="flex min-h-[5.5rem] flex-col gap-2 rounded-[14px] border border-[var(--line)] bg-white p-[17px] text-green no-underline transition hover:-translate-y-0.5 hover:border-green-mid"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-green-pale text-green-mid">
              <Download className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-green">{file.title}</span>
              <span className="mt-1 block text-sm leading-6 text-text-muted">{file.blurb}</span>
              <span className="mt-2 inline-block text-sm font-semibold text-green-mid">Download PDF →</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
