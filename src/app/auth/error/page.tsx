import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function AuthErrorPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center space-y-5">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-extrabold text-[#0A1628] dark:text-white">
        Authentication Link Expired or Invalid
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        We could not verify your confirmation or sign-in link. Please try
        signing in again or request a fresh confirmation email.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-bold"
        >
          Back to Login
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
      </div>
    </div>
  );
}
