import Link from 'next/link';
import { ArrowUpRight, PlayCircle } from 'lucide-react';

const trainingClasses = [
  {
    id: 'lo-system',
    title: 'The Loan Officer System That Converts',
    url: 'https://youtu.be/eptgSP3tpWQ',
    platform: 'YouTube',
  },
  {
    id: 'first-call',
    title: '8-Step First Call Training',
    url: 'https://youtu.be/kdd_qdJe9Yw',
    platform: 'YouTube',
  },
  {
    id: 'lead-to-app',
    title: 'New Lead to Application — Intelligence Hub & Shape CRM Overview',
    url: 'https://www.loom.com/share/ae0783a0cfd941ccbfdb92651f98e112',
    platform: 'Loom',
  },
  {
    id: 'credit-to-close',
    title: 'Credit to Close — LendingPad Overview',
    url: 'https://www.loom.com/share/61fd0dd375b3458da2126772f6e178ae',
    platform: 'Loom',
  },
] as const;

export function HubSidebarPanel() {
  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white p-5 text-text-dark">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">Support &amp; learning</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/deal-desk"
          className="inline-flex min-h-11 items-center rounded-full bg-green px-4 text-[13px] font-semibold text-white no-underline hover:bg-green-mid"
        >
          Deal Desk Help
        </Link>
        <Link
          href="/support"
          className="inline-flex min-h-11 items-center rounded-full bg-green px-4 text-[13px] font-semibold text-white no-underline hover:bg-green-mid"
        >
          IT Help Request
        </Link>
      </div>

      <h3 className="mt-5 font-display text-base text-green">Training Classes</h3>
      <ul className="m-0 list-none p-0">
        {trainingClasses.map((item) => (
          <li key={item.id} className="border-b border-[#e7eae3] last:border-b-0">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 py-2.5 text-inherit no-underline"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-pale text-green-mid">
                <PlayCircle className="h-4 w-4" strokeWidth={2} aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-green group-hover:text-green-mid">
                {item.title}
              </span>
              <span className="shrink-0 text-[11px] text-text-muted">{item.platform}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-text-muted opacity-0 group-hover:opacity-100" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
