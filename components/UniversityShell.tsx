import Link from 'next/link';
import { UniversityStats } from '@/components/UniversityProgress';

type UniversityShellProps = {
  children: React.ReactNode;
  kicker?: string;
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  showProfile?: boolean;
};

export function UniversityShell({
  children,
  kicker,
  title,
  description,
  backHref = '/university',
  backLabel = '← Your overview',
  showProfile = true,
}: UniversityShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-none flex-1 flex-col px-4 py-6 sm:px-8 sm:py-8 lg:px-[clamp(24px,3.1vw,58px)] lg:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-green-mid no-underline hover:underline"
        >
          {backLabel}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          {showProfile ? (
            <Link
              href="/university/profile"
              className="inline-flex min-h-8 items-center rounded-full border border-[#e9ede8] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#566c5d] no-underline hover:bg-green-pale"
            >
              My Profile
            </Link>
          ) : null}
          <UniversityStats />
        </div>
      </div>
      {title ? (
        <div className="mb-6 sm:mb-8">
          {kicker ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">{kicker}</p>
          ) : null}
          <h1 className="font-display mt-2 text-[1.75rem] font-medium leading-[1.15] text-green sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-2xl text-sm font-light leading-relaxed text-text-muted">{description}</p>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
