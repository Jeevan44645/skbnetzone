import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

let browserClient: SupabaseClient | null = null;

/**
 * Browser Supabase client configured via @supabase/ssr to persist auth sessions
 * in cookies shared with Next.js Server Components, Route Handlers, and Proxy.
 */
export function createClient(): SupabaseClient {
  const { url, key, configured } = getSupabaseEnv();
  if (!configured) {
    throw new Error(
      "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }
  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }
  return browserClient;
}
