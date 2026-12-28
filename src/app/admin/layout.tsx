import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { getServerSession } from "@/lib/local-auth";

async function RequireAdminAuth({ children }: { children: React.ReactNode }) {
  await connection();
  const { configured } = getSupabaseEnv();

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/login?next=/admin");
    }

    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      redirect("/dashboard");
    }
  } else {
    const session = await getServerSession();
    if (!session) {
      redirect("/login?next=/admin");
    }
    if (session.role !== "admin") {
      redirect("/dashboard");
    }
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <RequireAdminAuth>{children}</RequireAdminAuth>
    </Suspense>
  );
}
