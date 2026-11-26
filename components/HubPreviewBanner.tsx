import Link from 'next/link';
import type { ResolvedHubPersona } from '@/lib/hub-persona';

export function HubPreviewBanner({ resolvedPersona }: { resolvedPersona: ResolvedHubPersona }) {
  if (resolvedPersona.kind === 'self') return null;

  return (
    <div className="border-b border-amber-200/40 bg-amber-50 px-6 py-2 text-center text-sm text-amber-950 sm:px-12">
      <span className="font-medium">Preview mode:</span> you are viewing the Hub as{' '}
      <span className="font-semibold">{resolvedPersona.label}</span>. Platform tiles and links reflect this
      persona; your signed-in account is unchanged.{' '}
      <Link href="/preview" className="font-medium text-green underline-offset-2 hover:underline">
        Change view
      </Link>
    </div>
  );
}
