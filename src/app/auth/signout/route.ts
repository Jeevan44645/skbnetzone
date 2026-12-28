import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { SESSION_COOKIE_NAME } from "@/lib/local-auth";

export async function POST(req: NextRequest) {
  const { configured } = getSupabaseEnv();

  if (configured) {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    if (claimsData?.claims) {
      await supabase.auth.signOut();
    }
  }

  revalidatePath("/", "layout");
  const res = NextResponse.redirect(new URL("/login", req.url), {
    status: 302,
  });
  if (!configured) {
    res.cookies.delete(SESSION_COOKIE_NAME);
  }
  return res;
}
