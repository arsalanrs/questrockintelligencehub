'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Menu,
  UserRound,
  X,
} from 'lucide-react';

const links = [
  { href: '/university', label: 'Overview', icon: LayoutDashboard },
  { href: '/university/orientation', label: 'Orientation', icon: ListChecks },
  { href: '/university/training', label: 'Learning', icon: BookOpen },
  { href: '/university/profile', label: 'My profile', icon: UserRound },
];

function isActive(pathname: string, href: string) {
  if (href === '/university') return pathname === href;
  return (
    pathname.startsWith(href) ||
    (href === '/university/training' && pathname.startsWith('/university/watch/'))
  );
}

export function UniversityNavigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative flex min-h-[calc(100dvh-72px)] w-full">
      <button
        type="button"
        className="fixed right-4 top-[14px] z-[70] inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-green text-white md:hidden"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open ? (
        <button
          type="button"
          aria-label="Close menu overlay"
          className="fixed inset-x-0 bottom-0 top-[72px] z-[55] bg-[rgba(6,34,25,0.52)] md:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        aria-label="QuestRock University navigation"
        className={`fixed bottom-0 left-0 top-[72px] z-[60] flex w-[265px] flex-col border-r border-[var(--line)] bg-[#fafbf7] px-4 pb-6 pt-6 transition-transform duration-250 md:static md:top-auto md:z-auto md:h-auto md:min-h-[calc(100dvh-72px)] md:w-[242px] md:shrink-0 md:translate-x-0 md:px-4 md:pt-8 ${
          open ? 'translate-x-0' : '-translate-x-[110%] md:translate-x-0'
        }`}
      >
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 px-2.5 text-xs font-bold text-[#527764] no-underline hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> All Platforms
        </Link>

        <div className="mb-8 flex items-center gap-3 px-2.5">
          <span className="flex h-[42px] w-[42px] items-center justify-center rounded-[13px] bg-green text-white">
            <GraduationCap className="h-[22px] w-[22px]" />
          </span>
          <span className="font-display text-[20px] leading-[1.04] tracking-tight text-green">
            QuestRock
            <br />
            University
          </span>
        </div>

        <p className="mb-3 px-3.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#9ba69e]">
          Your workspace
        </p>

        <nav className="flex flex-col gap-1.5" aria-label="University pages">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-11 items-center gap-3 rounded-[11px] px-[15px] text-[13px] font-semibold no-underline transition-colors ${
                  active
                    ? 'bg-green text-white shadow-[0_6px_18px_rgba(31,72,52,0.11)]'
                    : 'text-[#527362] hover:bg-[#edf5ed]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-[var(--border)] px-2.5 pt-4">
          <p className="text-[10px] text-[#a0a9a2]">QuestRock University · Learning portal</p>
        </div>
      </aside>

      <main id="university-content" className="min-w-0 flex-1 pb-[72px] md:pb-0">
        {children}
      </main>

      <nav
        aria-label="Mobile section navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-[#e5ebe4] bg-white/95 px-2 pb-[max(7px,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
      >
        {links.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[45px] flex-col items-center justify-center gap-1 text-[9.5px] font-bold no-underline ${
                active ? 'text-[#255f42]' : 'text-[#7e9383]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              {label === 'My profile' ? 'Profile' : label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
