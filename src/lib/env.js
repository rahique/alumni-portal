/**
 * Reads and sanity-checks the public Supabase environment variables.
 *
 * Set these in Vercel → Project Settings → Environment Variables for
 * Production, Preview, and Development (or in .env.local when running locally).
 *
 * We fail loudly here instead of letting Supabase throw a vague network error
 * later, because a missing key is almost always a deploy-config mistake.
 *
 * @returns {{ url: string, anonKey: string }}
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. " +
        "Add them in Vercel Project Settings → Environment Variables " +
        "(or in .env.local for local development).",
    );
  }

  // Common misconfig: pasting the REST endpoint instead of the project URL.
  if (url.includes("/rest/v1")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL must be the project URL " +
        "(https://xxxx.supabase.co), not the /rest/v1 endpoint.",
    );
  }

  return { url, anonKey };
}
