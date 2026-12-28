"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { registerUser } from "@/lib/data-client";
import { useAuth, useToast } from "@/components/Providers";

export default function RegisterPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifyNotice, setVerifyNotice] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      const res = await registerUser({
        full_name: fullName,
        email,
        mobile,
        password,
        address,
      });

      if (res.needsEmailConfirmation) {
        setVerifyNotice(true);
        showToast(
          "info",
          "Verify Your Email",
          "Please check your inbox to confirm your account, then sign in."
        );
        return;
      }

      if (res.user) {
        setUser(res.user);
        showToast(
          "success",
          "Account Created!",
          "Welcome to SKB NETZONE Customer Portal."
        );
        router.push("/dashboard");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not register account.";
      setError(msg);
      showToast("error", "Registration Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-[#0A1628] text-white shadow-lg">
          <UserPlus className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] dark:text-white">
          Create Customer Account
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Track bookings, view history, and manage your profile easily.
        </p>
      </div>

      {verifyNotice ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#0d1b31] p-6 text-center space-y-4">
          <h2 className="text-lg font-bold text-[#0A1628] dark:text-white">
            Check Your Email
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            We sent a confirmation link to <strong>{email}</strong>. Click it
            and then sign in.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 text-white px-5 py-2.5 text-sm font-bold"
          >
            Go to Login
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 sm:p-8 shadow-xl space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-mobile"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Mobile Number *
            </label>
            <input
              id="reg-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-address"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Address (Optional)
            </label>
            <input
              id="reg-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Locality / City"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Password * (min 6 chars)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 px-6 text-sm font-bold shadow-md shadow-blue-600/25 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Register Account
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-blue-600 dark:text-sky-400 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
