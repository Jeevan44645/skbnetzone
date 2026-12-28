"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Info,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserCheck,
  UserCircle2,
} from "lucide-react";
import { getBackendMode, loginUser, logoutUser } from "@/lib/data-client";
import { useAuth, useToast } from "@/components/Providers";

type LoginMode = "customer" | "admin";

function resolvePostLoginPath(
  role: "customer" | "admin",
  rawNext: string | null
): string {
  if (rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    if (rawNext.startsWith("/admin") && role !== "admin") {
      return "/dashboard";
    }
    return rawNext;
  }
  return role === "admin" ? "/admin" : "/dashboard";
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const modeParam = searchParams.get("mode");

  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [loginMode, setLoginMode] = useState<LoginMode>(
    modeParam === "admin" || nextParam?.startsWith("/admin")
      ? "admin"
      : "customer"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const backendMode = getBackendMode();

  useEffect(() => {
    if (user) {
      router.replace(resolvePostLoginPath(user.role, nextParam));
    }
  }, [user, router, nextParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      const loggedIn = await loginUser(email, password);

      if (loginMode === "admin" && loggedIn.role !== "admin") {
        await logoutUser();
        setUser(null);
        const msg =
          "This account does not have Admin privileges. Please switch to Customer Login.";
        setError(msg);
        showToast("error", "Admin Access Required", msg);
        return;
      }

      setUser(loggedIn);
      showToast(
        "success",
        loggedIn.role === "admin" ? "Admin Signed In" : "Welcome back!",
        `Signed in as ${loggedIn.full_name}`
      );
      router.refresh();
      const target =
        loginMode === "admin"
          ? "/admin"
          : resolvePostLoginPath(loggedIn.role, nextParam);
      router.push(target);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed.";
      setError(msg);
      showToast("error", "Sign In Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = loginMode === "admin";

  return (
    <div className="bento-grid-bg min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2.5">
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md transition-colors ${
              isAdmin ? "bg-indigo-600" : "bg-slate-900 dark:bg-white dark:text-slate-950"
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-6 w-6" />
            ) : (
              <UserCircle2 className="h-6 w-6" />
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {isAdmin ? "Admin Console Login" : "Sign In to SKB NETZONE"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isAdmin
              ? "Authorized staff only — manage services, bookings & enquiries."
              : "Track your bookings, view history, and manage your profile."}
          </p>
        </div>

        {/* Segmented Customer / Admin Switcher */}
        <div
          role="tablist"
          aria-label="Login account type"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isAdmin}
            onClick={() => {
              setLoginMode("customer");
              setError("");
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              !isAdmin
                ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <UserCircle2 className="h-4 w-4" />
            Customer Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAdmin}
            onClick={() => {
              setLoginMode("admin");
              setError("");
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              isAdmin
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Login
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bento-card rounded-3xl p-6 sm:p-8 space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {isAdmin ? "Admin Email Address" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAdmin ? "admin@example.com" : "you@example.com"}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl disabled:opacity-60 text-white py-3 px-6 text-sm font-semibold shadow-sm transition-all ${
              isAdmin
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-100 dark:text-slate-950"
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isAdmin ? "Verifying Admin..." : "Signing In..."}
              </>
            ) : (
              <>
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {isAdmin ? "Sign In as Admin" : "Sign In"}
              </>
            )}
          </button>

          {!isAdmin && (
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              New customer?{" "}
              <Link
                href="/register"
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Create a free account
              </Link>
            </p>
          )}
        </form>

        {backendMode === "local" && (
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 text-xs space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-indigo-800 dark:text-indigo-300">
              <Info className="h-4 w-4 shrink-0" />
              Local Preview Mode — Quick Demo Accounts
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Running on built-in local storage until Supabase env keys are
              added to <code className="font-mono">.env.local</code>.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setLoginMode("customer");
                  setEmail("rahul@example.com");
                  setPassword("Customer@123");
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-3 py-2 font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
              >
                <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
                Fill Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode("admin");
                  setEmail("admin@skbnetzone.com");
                  setPassword("Admin@SKB2026");
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-3 py-2 font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                Fill Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
