import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Book a Service Online",
  description:
    "Book government forms, exam applications, printing, lamination, and ticket assistance online at SKB NETZONE.",
};

export default function BookPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-sky-400 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Encrypted & Privacy-Safe Booking
          </span>
        </div>

        <Suspense
          fallback={
            <div className="h-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] animate-pulse" />
          }
        >
          <BookingForm />
        </Suspense>
      </div>
    </div>
  );
}
