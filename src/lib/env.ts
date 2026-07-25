/**
 * Validated public env vars used by Supabase clients.
 * Set these in Vercel → Project Settings → Environment Variables
 * for Production, Preview, and Development.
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

  // Common misconfig: pasting the REST endpoint instead of the project URL
  if (url.includes("/rest/v1")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL must be the project URL " +
        "(https://xxxx.supabase.co), not the /rest/v1 endpoint.",
    );
  }

  return { url, anonKey };
}
