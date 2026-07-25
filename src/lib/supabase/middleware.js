import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Keeps the logged-in user's session alive on every request.
 *
 * Supabase access tokens are short-lived. Middleware is the only place that can
 * both refresh them and write the new cookies back to the browser, so we do it
 * here once per request. Pages downstream then always see a valid session.
 *
 * @param {import("next/server").NextRequest} request
 * @returns {Promise<NextResponse>} The response, carrying any refreshed cookies.
 */
export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Update the incoming request so the rest of this pass sees fresh cookies,
        // then rebuild the response so the browser receives them too.
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );

        supabaseResponse = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Calling getUser() is what actually triggers the token refresh.
  await supabase.auth.getUser();

  return supabaseResponse;
}
