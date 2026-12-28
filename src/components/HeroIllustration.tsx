import React from "react";
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Globe2,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg animate-fade-up">
      {/* Subtle glowing backdrop */}
      <div className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-blue-600/30 via-sky-400/20 to-indigo-500/25 blur-3xl animate-pulse-glow" />

      {/* Main Dashboard-Style Preview Card */}
      <div className="relative rounded-3xl border border-white/20 bg-gradient-to-b from-[#0f2447]/95 to-[#09162e]/95 backdrop-blur-xl p-6 shadow-2xl text-white">
        {/* Window header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs font-semibold text-sky-200">
              S K B Net Zone • Service Console
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Counter
          </span>
        </div>

        {/* Highlight Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 hover:bg-white/[0.09] transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/25 text-sky-300 ring-1 ring-sky-400/20">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                Verified
              </span>
            </div>
            <p className="mt-3 text-sm font-bold">Govt & Exam Forms</p>
            <p className="text-xs text-slate-300 mt-0.5">
              PAN, Passport, SSC, Scholarship
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 hover:bg-white/[0.09] transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/20">
                <Printer className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                Same-Day
              </span>
            </div>
            <p className="mt-3 text-sm font-bold">Print & Studio Photo</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Colour Print, Scan & Lamination
            </p>
          </div>
        </div>

        {/* Live Queue Status Preview */}
        <div className="mt-4 rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-sky-200 inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              Sample Live Status Feed
            </span>
            <span className="text-[11px] text-slate-400">Real-time updates</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-[#0A1628]/80 px-3 py-2 text-xs border border-white/5">
              <div>
                <p className="font-semibold text-white">PAN Card Correction</p>
                <p className="text-[10px] text-slate-400">ID: SKB-2026-1042</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                <CheckCircle2 className="h-3 w-3" /> Ready
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#0A1628]/80 px-3 py-2 text-xs border border-white/5">
              <div>
                <p className="font-semibold text-white">Online Exam Form</p>
                <p className="text-[10px] text-slate-400">ID: SKB-2026-1048</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 text-sky-300 px-2.5 py-0.5 text-[10px] font-bold">
                <Clock className="h-3 w-3" /> In Progress
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Status Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-3.5 border-t border-white/10">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Zero Aadhaar Storage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-4 w-4 text-sky-400" />
            23+ Services
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-blue-400" />
            Instant Booking ID
          </span>
        </div>
      </div>

      {/* Floating badge */}
      <div className="hidden sm:flex absolute -bottom-5 -left-5 items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b31] px-4 py-3 shadow-2xl animate-float-slow">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-[#0A1628] text-white font-extrabold text-xs shadow-sm">
          10k+
        </div>
        <div className="leading-tight">
          <p className="text-xs font-extrabold text-[#0A1628] dark:text-white">
            Forms & Prints Delivered
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            4.9★ Rated Local Service Hub
          </p>
        </div>
      </div>
    </div>
  );
}
