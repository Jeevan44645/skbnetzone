import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./config";

/**
 * Per-request server Supabase client for Server Components, Server Actions,
 * and Route Handlers. Always creates a fresh instance per request.
 */
export async function createClient() {
  const { url, key, configured } = getSupabaseEnv();
  if (!configured) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where cookies are read-only;
          // Next.js Proxy handles refreshing and persisting cookies.
        }
      },
    },
  });
}
