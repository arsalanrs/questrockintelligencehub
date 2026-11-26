import { type NextRequest, NextResponse } from 'next/server';
import { investorHubApplyUrlForEmail } from '@/lib/investor-hub-access';
import { getHubViewerContext } from '@/lib/hub-viewer-context';

/**
 * Redirects the signed-in Hub user to their personal Investor Hub apply link
 * (attributed to their LO roster entry when known).
 */
export async function GET(request: NextRequest) {
  const ctx = await getHubViewerContext();

  if (!ctx.authUserId) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const url = investorHubApplyUrlForEmail(ctx.viewerEmail);
  return NextResponse.redirect(url);
}
