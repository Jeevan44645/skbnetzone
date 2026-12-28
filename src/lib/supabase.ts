import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./supabase/config";
import { createClient } from "./supabase/client";

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv().configured;
}

/**
 * Returns the cookie-synced @supabase/ssr browser client using only the public
 * publishable/anon key. Never imports or exposes secret/service_role keys.
 */
export function getSupabaseBrowserClient(): SupabaseClient {
  return createClient();
}
