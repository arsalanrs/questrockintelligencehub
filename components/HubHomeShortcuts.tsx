import Link from 'next/link';

type HubHomeShortcutsProps = {
  showUniversity: boolean;
};

const shortcuts = [
  {
    href: '/tools/processing-resources',
    kicker: 'Tools',
    title: 'Processing Resources',
    blurb: 'Checklists · Title & insurance · Investors',
    always: true,
  },
  {
    href: '/tools/lo-resources',
    kicker: 'Tools',
    title: 'LO Resources',
    blurb: 'Training and underwriting checklists',
    always: true,
  },
  {
    href: '/university',
    kicker: 'Learning',
    title: 'QuestRock University',
    blurb: 'Training and onboarding',
    always: false,
  },
] as const;

export function HubHomeShortcuts({ showUniversity }: HubHomeShortcutsProps) {
  const items = shortcuts.filter((item) => item.always || showUniversity);

  return (
    <section className="mx-auto grid max-w-hub grid-cols-1 gap-3 px-6 pb-8 sm:grid-cols-2 sm:px-12 lg:grid-cols-3">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="rounded-2xl border border-[var(--line)] bg-white p-5 no-underline transition-colors hover:border-green-mid"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">{item.kicker}</p>
          <h2 className="font-display mt-1.5 text-[23px] font-medium text-green">{item.title}</h2>
          <p className="mt-1 text-[13px] text-text-muted">{item.blurb}</p>
          <p className="mt-3.5 text-sm font-semibold text-green-mid">Open →</p>
        </Link>
      ))}
    </section>
  );
}
