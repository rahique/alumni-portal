import { updateSession } from "@/lib/supabase/middleware";

/**
 * Runs on the server before any page is rendered.
 *
 * Its only job here is to refresh the Supabase auth session, so pages further
 * down never have to deal with an expired token.
 *
 * (This used to be called `middleware`; Next.js renamed the convention to
 * `proxy` in v16.)
 *
 * @param {import("next/server").NextRequest} request
 */
export async function proxy(request) {
  return await updateSession(request);
}

export const config = {
  // Run on page requests, but skip Next.js internals and static images — those
  // don't need a session, and matching them would just slow every asset down.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
