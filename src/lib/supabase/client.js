import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Creates a Supabase client for use in the browser (Client Components).
 * Safe to call repeatedly — @supabase/ssr reuses a single underlying instance.
 */
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
