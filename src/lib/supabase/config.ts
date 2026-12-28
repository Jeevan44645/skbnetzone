export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  const configured = Boolean(
    url &&
      key &&
      !url.includes("your-project-ref") &&
      !key.includes("your_key_here") &&
      !key.includes("your-anon-key")
  );

  return { url, key, configured };
}
