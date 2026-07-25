import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Creates a Supabase client for use on the server — in Server Components,
 * Server Actions, and route handlers.
 *
 * The client reads the signed-in user from the request cookies, so every query
 * it makes runs as that user and respects our row-level security policies.
 * Always call this per request; never cache the returned client.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseEnv();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components aren't allowed to write cookies. That's fine —
          // the middleware already refreshed the session for this request.
        }
      },
    },
  });
}
