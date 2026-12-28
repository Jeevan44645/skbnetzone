"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileUp,
  Loader2,
  MessageCircle,
  SearchCheck,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { BookingRecord, ServiceCategory, ServiceItem } from "@/types";
import { createBooking, fetchServices } from "@/lib/data-client";
import { DEFAULT_SERVICES } from "@/lib/default-services";
import {
  detectSensitiveCredentials,
  isValidEmail,
  isValidMobile,
  validateUploadFileMeta,
} from "@/lib/validation";
import { useAuth, useToast } from "./Providers";
import { StatusBadge } from "./StatusBadge";
import { getWhatsAppUrl } from "@/config/site";

const CATEGORY_ORDER: ServiceCategory[] = [
  "Government Services",
  "Education Services",
  "Digital Services",
  "Other Services",
];

export function BookingForm() {
  const searchParams = useSearchParams();
  const preselectedSlug = searchParams.get("service") || "";
  const { user } = useAuth();
  const { showToast } = useToast();

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [customerNameOverride, setCustomerNameOverride] = useState<string | null>(null);
  const [mobileOverride, setMobileOverride] = useState<string | null>(null);
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [requirements, setRequirements] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const customerName = customerNameOverride ?? user?.full_name ?? "";
  const mobile = mobileOverride ?? user?.mobile ?? "";
  const email = emailOverride ?? user?.email ?? "";

  useEffect(() => {
    fetchServices(false)
      .then((list) => {
        if (list.length > 0) setServices(list);
      })
      .catch(() => {});
  }, []);

  const resolvedServiceId = useMemo(() => {
    if (selectedServiceId) return selectedServiceId;
    if (preselectedSlug) {
      const match = services.find(
        (s) =>
          s.slug === preselectedSlug ||
          s.id === preselectedSlug ||
          s.name.toLowerCase() === preselectedSlug.toLowerCase()
      );
      if (match) return match.id;
    }
    return services[0]?.id || "";
  }, [services, preselectedSlug, selectedServiceId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === resolvedServiceId) || services[0],
    [services, resolvedServiceId]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }
    const err = validateUploadFileMeta(picked.name, picked.type, picked.size);
    if (err) {
      showToast("error", "Invalid File", err);
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!selectedService) {
      setFormError("Please select a service.");
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!isValidMobile(mobile)) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (email && !isValidEmail(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!preferredDate) {
      setFormError("Please choose a preferred date.");
      return;
    }
    const sensitiveWarning = detectSensitiveCredentials(requirements);
    if (sensitiveWarning) {
      setFormError(sensitiveWarning);
      return;
    }

    try {
      setSubmitting(true);
      const created = await createBooking(
        {
          service_id: selectedService.id,
          service_name: selectedService.name,
          service_category: selectedService.category,
          customer_name: customerName,
          mobile,
          email,
          preferred_date: preferredDate,
          requirements,
        },
        file
      );
      setConfirmedBooking(created);
      showToast(
        "success",
        "Booking Confirmed!",
        `Your Booking ID is ${created.booking_code}.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not submit booking.";
      setFormError(msg);
      showToast("error", "Booking Failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#0d1b31] p-6 sm:p-8 shadow-xl animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0A1628] dark:text-white">
                Service Booking Confirmed!
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Save your Booking ID below to track live progress.
              </p>
            </div>
          </div>
          <StatusBadge status={confirmedBooking.status} />
        </div>

        <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-950/50 dark:to-slate-900 border border-blue-200 dark:border-blue-800/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300">
              Generated Booking ID
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <p className="text-2xl font-black tracking-wide text-[#0A1628] dark:text-white">
                {confirmedBooking.booking_code}
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(confirmedBooking.booking_code);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-700 bg-white dark:bg-[#0d1b31] px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-blue-50"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
          <Link
            href={`/track?code=${encodeURIComponent(
              confirmedBooking.booking_code
            )}&mobile=${encodeURIComponent(confirmedBooking.mobile)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors"
          >
            <SearchCheck className="h-4 w-4" />
            Check Booking Status
          </Link>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Selected Service
            </dt>
            <dd className="font-bold text-[#0A1628] dark:text-white mt-0.5">
              {confirmedBooking.service_name}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Preferred Date
            </dt>
            <dd className="font-bold text-[#0A1628] dark:text-white mt-0.5">
              {confirmedBooking.preferred_date}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Customer Name
            </dt>
            <dd className="font-bold text-[#0A1628] dark:text-white mt-0.5">
              {confirmedBooking.customer_name}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Mobile Number
            </dt>
            <dd className="font-bold text-[#0A1628] dark:text-white mt-0.5">
              {confirmedBooking.mobile}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={getWhatsAppUrl(
              `Hello SKB NETZONE! I just booked "${confirmedBooking.service_name}" (Booking ID: ${confirmedBooking.booking_code}) for ${confirmedBooking.preferred_date}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Share Booking on WhatsApp
          </a>
          {user && (
            <Link
              href={user.role === "admin" ? "/admin" : "/dashboard"}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-[#0A1628] dark:text-white hover:border-blue-500"
            >
              View in Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setRequirements("");
              setFile(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Book Another Service
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 sm:p-8 shadow-xl space-y-6"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1628] dark:text-white">
            Book a Digital Service
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Reserve your counter slot & get an instant Booking ID.
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-sky-300">
          <Sparkles className="h-3.5 w-3.5" />
          Fast Confirmation
        </span>
      </div>

      {/* 3-Step Visual Progress */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-[#091426] p-2.5 border border-slate-200/80 dark:border-slate-800 text-[11px] sm:text-xs font-semibold">
        <div className="flex items-center gap-2 rounded-lg bg-white dark:bg-[#0d1b31] px-2.5 py-2 shadow-2xs text-blue-700 dark:text-sky-300">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white text-[10px] font-bold">
            1
          </span>
          <span className="truncate">Choose Service</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-600 dark:text-slate-300">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold">
            2
          </span>
          <span className="truncate">Details & Date</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-600 dark:text-slate-300">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold">
            3
          </span>
          <span className="truncate">Get Booking ID</span>
        </div>
      </div>

      {/* Security Reminder */}
      <div className="flex items-start gap-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-3.5 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Privacy Notice:</strong> Never enter your Aadhaar number,
          bank PIN, OTP, or portal passwords in online forms. Bring original IDs
          to our counter only when required.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300"
        >
          {formError}
        </div>
      )}

      {/* Service Selection */}
      <div>
        <label
          htmlFor="booking-service"
          className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
        >
          Select Service <span className="text-rose-500">*</span>
        </label>
        <select
          id="booking-service"
          value={resolvedServiceId}
          onChange={(e) => setSelectedServiceId(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          {CATEGORY_ORDER.map((category) => {
            const items = services.filter((s) => s.category === category);
            if (items.length === 0) return null;
            return (
              <optgroup key={category} label={category}>
                {items.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} ({srv.price_label})
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>

        {selectedService && (
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-3.5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ServiceIcon name={selectedService.icon} className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A1628] dark:text-white">
                  {selectedService.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {selectedService.description}
                </p>
              </div>
            </div>
            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 text-xs">
              <span className="font-extrabold text-blue-700 dark:text-sky-300">
                {selectedService.price_label}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3" />
                {selectedService.estimated_time}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="booking-name"
            className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="booking-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerNameOverride(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="booking-mobile"
            className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
          >
            Mobile Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="booking-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobileOverride(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
          >
            Email Address <span className="text-xs font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="booking-email"
            type="email"
            value={email}
            onChange={(e) => setEmailOverride(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="booking-date"
            className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
          >
            Preferred Date <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="booking-date"
              type="date"
              required
              min={todayStr}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div>
        <label
          htmlFor="booking-notes"
          className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5"
        >
          Additional Requirements / Notes
        </label>
        <textarea
          id="booking-notes"
          rows={3}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Describe copies needed, exam name, or preferred time slot (do not include Aadhaar number or OTPs)..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Optional Supporting Document Upload */}
      <div>
        <label className="block text-sm font-semibold text-[#0A1628] dark:text-slate-200 mb-1.5">
          Upload Document for Printing / Form Pre-check{" "}
          <span className="text-xs font-normal text-slate-400">
            (Optional — PDF, JPG, PNG, WEBP up to 5 MB)
          </span>
        </label>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#091426] p-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#0A1628] dark:text-white hover:border-blue-500 transition-colors">
            <FileUp className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>{file ? "Change File" : "Choose File"}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {file ? (
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
              <span className="font-medium truncate max-w-[220px]">
                {file.name}
              </span>
              <span className="text-slate-400">
                ({(file.size / 1024).toFixed(0)} KB)
              </span>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-rose-500 hover:text-rose-600 p-1"
                aria-label="Remove file"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Great for printouts, resumes, or photo resizing. Avoid uploading
              sensitive Aadhaar scans online.
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-[#0A1628] disabled:opacity-60 text-white py-3.5 px-6 text-sm font-bold shadow-lg shadow-blue-600/25 transition-all"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Service Booking...
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Submit Service Request & Generate Booking ID
          </>
        )}
      </button>
    </form>
  );
}
