"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Eye,
  FileDown,
  History,
  Loader2,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { BookingRecord } from "@/types";
import {
  fetchBookings,
  getDocumentDownloadUrl,
  updateProfile,
} from "@/lib/data-client";
import { useAuth, useToast } from "@/components/Providers";
import { StatusBadge } from "@/components/StatusBadge";

export default function CustomerDashboardPage() {
  const { user, authLoading, setUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"bookings" | "profile">("bookings");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null
  );

  // Profile form state (derived from user unless edited)
  const [fullNameOverride, setFullNameOverride] = useState<string | null>(null);
  const [mobileOverride, setMobileOverride] = useState<string | null>(null);
  const [addressOverride, setAddressOverride] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const fullName = fullNameOverride ?? user?.full_name ?? "";
  const mobile = mobileOverride ?? user?.mobile ?? "";
  const address = addressOverride ?? user?.address ?? "";

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchBookings()
      .then((list) => {
        if (active) setBookings(list);
      })
      .catch((err) => {
        if (active) {
          showToast(
            "error",
            "Could not load bookings",
            err instanceof Error ? err.message : undefined
          );
        }
      })
      .finally(() => {
        if (active) setLoadingBookings(false);
      });
    return () => {
      active = false;
    };
  }, [user, showToast]);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      active: bookings.filter(
        (b) => b.status === "pending" || b.status === "in_progress"
      ).length,
      completed: bookings.filter((b) => b.status === "completed").length,
    };
  }, [bookings]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const updated = await updateProfile({
        full_name: fullName,
        mobile,
        address,
      });
      setUser(updated);
      showToast("success", "Profile Updated", "Your account details were saved.");
    } catch (err) {
      showToast(
        "error",
        "Update Failed",
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleOpenDocument = async (path: string) => {
    try {
      const url = await getDocumentDownloadUrl(path);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast(
        "error",
        "Download Error",
        err instanceof Error ? err.message : "Could not open file."
      );
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#0A1628] dark:text-white">
          Sign In Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Please log in to view your booking history and profile.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 text-white px-6 py-3 text-sm font-bold"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0A1628] to-blue-900 p-6 sm:p-8 text-white shadow-lg">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Customer Portal
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">
            Welcome, {user.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {user.email} • {user.mobile}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0A1628] px-4 py-2.5 text-sm font-bold transition-colors"
            >
              Open Admin Console
            </Link>
          )}
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 text-sm font-bold shadow-md transition-colors"
          >
            <CalendarPlus className="h-4 w-4" />
            New Service Booking
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Bookings
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#0A1628] dark:text-white">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-500">
            Active / Pending
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#0A1628] dark:text-white">
            {stats.active}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            Completed
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#0A1628] dark:text-white">
            {stats.completed}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors ${
            tab === "bookings"
              ? "border-blue-600 text-blue-600 dark:text-sky-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <History className="h-4 w-4" />
          My Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors ${
            tab === "profile"
              ? "border-blue-600 text-blue-600 dark:text-sky-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <User className="h-4 w-4" />
          Update Profile
        </button>
      </div>

      {/* Bookings List */}
      {tab === "bookings" ? (
        loadingBookings ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white dark:bg-[#0d1b31] border border-slate-200 dark:border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0d1b31] p-12 text-center space-y-3">
            <Clock className="h-10 w-10 text-blue-500 mx-auto" />
            <h2 className="text-lg font-bold text-[#0A1628] dark:text-white">
              No Bookings Yet
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Book your first service online and track every step right here.
            </p>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-sm font-bold"
            >
              Book a Service
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm hover:border-blue-400/60 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-extrabold tracking-wider text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-md">
                      {b.booking_code}
                    </span>
                    <StatusBadge status={b.status} />
                  </div>
                  <h3 className="text-base font-bold text-[#0A1628] dark:text-white">
                    {b.service_name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Preferred: {b.preferred_date}
                    </span>
                    <span>
                      Submitted: {new Date(b.created_at).toLocaleDateString()}
                    </span>
                  </p>
                  {b.admin_notes && (
                    <p className="text-xs text-blue-700 dark:text-sky-300 pt-1">
                      Note: {b.admin_notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(b)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-[#0A1628] dark:text-white hover:border-blue-500 transition-colors"
                  >
                    <Eye className="h-4 w-4 text-blue-600" />
                    View Details & Status
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Profile Form */
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 sm:p-8 shadow-sm space-y-5"
        >
          <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
            Personal Details
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
              Email Address (Read-only)
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullNameOverride(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobileOverride(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddressOverride(e.target.value)}
              placeholder="Your locality or address"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-bold"
          >
            {savingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </form>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 shadow-2xl space-y-5 animate-fade-up">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-bold text-blue-600 dark:text-sky-400">
                  {selectedBooking.booking_code}
                </p>
                <h2 className="text-xl font-extrabold text-[#0A1628] dark:text-white">
                  {selectedBooking.service_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3">
                <span className="text-slate-400">Status</span>
                <div className="mt-1">
                  <StatusBadge status={selectedBooking.status} />
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3">
                <span className="text-slate-400">Preferred Date</span>
                <p className="mt-1 font-bold text-sm text-[#0A1628] dark:text-white">
                  {selectedBooking.preferred_date}
                </p>
              </div>
            </div>

            {selectedBooking.requirements && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5 text-xs">
                <p className="font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Your Requirements
                </p>
                <p className="mt-1 text-sm text-[#0A1628] dark:text-slate-200">
                  {selectedBooking.requirements}
                </p>
              </div>
            )}

            {selectedBooking.document_path && (
              <button
                type="button"
                onClick={() =>
                  handleOpenDocument(selectedBooking.document_path!)
                }
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-bold text-blue-700 dark:text-sky-300"
              >
                <FileDown className="h-4 w-4" />
                Download Uploaded Document ({selectedBooking.document_name})
              </button>
            )}

            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0A1628] dark:text-white mb-3">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Application Timeline
              </h3>
              <ol className="space-y-3 border-l-2 border-blue-200 dark:border-blue-800 ml-2 pl-4">
                {(selectedBooking.history || []).map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-600" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={h.status} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(h.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {h.note}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
