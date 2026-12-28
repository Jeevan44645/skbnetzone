"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  FileText,
  History,
  Loader2,
  SearchCheck,
} from "lucide-react";
import { BookingRecord } from "@/types";
import { trackBooking } from "@/lib/data-client";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/Providers";

function TrackBookingContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const initialCode = searchParams.get("code") || "";
  const initialMobile = searchParams.get("mobile") || "";
  const [bookingCode, setBookingCode] = useState(initialCode);
  const [mobile, setMobile] = useState(initialMobile);
  const [loading, setLoading] = useState(Boolean(initialCode && initialMobile));
  const [error, setError] = useState("");
  const [result, setResult] = useState<BookingRecord | null>(null);

  const runLookup = async (code: string, phone: string) => {
    setError("");
    try {
      setLoading(true);
      const data = await trackBooking(code, phone);
      setResult(data);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to check status.";
      setError(msg);
      setResult(null);
      showToast("error", "Not Found", msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialCode || !initialMobile) return;
    let active = true;
    trackBooking(initialCode, initialMobile)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Unable to check status.";
        setError(msg);
        setResult(null);
        showToast("error", "Not Found", msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(bookingCode, mobile);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300">
          <SearchCheck className="h-3.5 w-3.5" />
          Live Application Tracker
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1628] dark:text-white tracking-tight">
          Check Your Booking Status
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Enter your Booking ID and registered 10-digit mobile number to view
          real-time progress.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 shadow-lg space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="track-code"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Booking ID
            </label>
            <input
              id="track-code"
              type="text"
              required
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value)}
              placeholder="e.g., SKB-2026-1042"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm font-semibold uppercase text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="track-mobile"
              className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Mobile Number
            </label>
            <input
              id="track-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 px-6 text-sm font-bold transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking Status...
            </>
          ) : (
            <>
              <SearchCheck className="h-4 w-4" />
              Track Booking
            </>
          )}
        </button>

        {error && (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400 text-center">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 sm:p-8 shadow-xl space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                {result.booking_code}
              </p>
              <h2 className="text-xl font-extrabold text-[#0A1628] dark:text-white mt-0.5">
                {result.service_name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {result.service_category} • Customer: {result.customer_name}
              </p>
            </div>
            <StatusBadge status={result.status} />
          </div>

          {/* Visual 3-Stage Progress Stepper */}
          {result.status === "cancelled" ? (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/80 dark:bg-rose-950/30 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
              This booking was cancelled. Contact SKB NETZONE if you wish to reschedule.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-[#091426] p-3 border border-slate-200/70 dark:border-slate-800">
              {[
                { key: "pending", label: "1. Request Received", active: true },
                {
                  key: "in_progress",
                  label: "2. Processing",
                  active:
                    result.status === "in_progress" ||
                    result.status === "completed",
                },
                {
                  key: "completed",
                  label: "3. Ready / Done",
                  active: result.status === "completed",
                },
              ].map((step) => (
                <div key={step.key} className="space-y-1.5">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      step.active
                        ? "bg-gradient-to-r from-blue-600 to-sky-400"
                        : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                  <p
                    className={`text-[11px] font-bold ${
                      step.active
                        ? "text-[#0A1628] dark:text-white"
                        : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
              <Calendar className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preferred Date
                </p>
                <p className="font-bold text-[#0A1628] dark:text-white">
                  {result.preferred_date}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
              <FileText className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Uploaded File
                </p>
                <p className="font-bold text-[#0A1628] dark:text-white truncate max-w-[200px]">
                  {result.document_name || "None attached"}
                </p>
              </div>
            </div>
          </div>

          {result.admin_notes && (
            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 p-4 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300">
                Counter Note
              </p>
              <p className="mt-1 text-[#0A1628] dark:text-slate-200">
                {result.admin_notes}
              </p>
            </div>
          )}

          {/* Status Timeline */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0A1628] dark:text-white mb-4">
              <History className="h-4 w-4 text-blue-600" />
              Status History
            </h3>
            <ol className="space-y-4 border-l-2 border-blue-200 dark:border-blue-800 ml-2 pl-5">
              {(result.history || []).map((entry) => (
                <li key={entry.id} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-[#0d1b31]" />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs text-slate-400">
                      {new Date(entry.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {entry.note}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-slate-500 dark:text-slate-400">
        Have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-blue-600 dark:text-sky-400 hover:underline"
        >
          Log in to your Customer Dashboard
        </Link>{" "}
        to view all your bookings in one place.
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16">
          <div className="h-64 rounded-2xl bg-white dark:bg-[#0d1b31] animate-pulse" />
        </div>
      }
    >
      <TrackBookingContent />
    </Suspense>
  );
}
