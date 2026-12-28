import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./config";

function isProtectedCustomerRoute(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function isProtectedAdminRoute(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function isAuthRoute(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}

export async function updateSession(request: NextRequest) {
  const { url, key, configured } = getSupabaseEnv();
  const pathname = request.nextUrl.pathname;

  if (!configured) {
    // Fallback when running in Local Preview Mode without Supabase env vars
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  // Always instantiate a new client per request (never share globally)
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        Object.entries(headers).forEach(([headerKey, headerValue]) =>
          supabaseResponse.headers.set(headerKey, headerValue)
        );
      },
    },
  });

  // IMPORTANT: Use getClaims() (verifies JWT signature against JWKS),
  // never trust getSession() in server/proxy code.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const needsAuth =
    isProtectedCustomerRoute(pathname) || isProtectedAdminRoute(pathname);

  if (!claims && needsAuth) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (claims && (isProtectedAdminRoute(pathname) || isAuthRoute(pathname))) {
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", claims.sub)
      .maybeSingle();

    const role = profile?.role === "admin" ? "admin" : "customer";

    if (isProtectedAdminRoute(pathname) && role !== "admin") {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = "/dashboard";
      dashUrl.search = "";
      return NextResponse.redirect(dashUrl);
    }

    if (isAuthRoute(pathname)) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = role === "admin" ? "/admin" : "/dashboard";
      targetUrl.search = "";
      return NextResponse.redirect(targetUrl);
    }
  }

  return supabaseResponse;
}
