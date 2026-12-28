"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Sparkles } from "lucide-react";
import { DEFAULT_SERVICES } from "@/lib/default-services";
import { getServiceImage } from "@/lib/service-images";

export function ServicesSlideBar() {
  const items = [...DEFAULT_SERVICES, ...DEFAULT_SERVICES];

  return (
    <section
      aria-label="Services Hoverboard"
      className="relative border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-5 sm:py-7 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Explore Services
          </h2>
          <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Hover to Pause
          </span>
        </div>
        <a
          href="#services"
          className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
        >
          View All 20
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Subtle Left & Right Edge Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-20 bg-gradient-to-r from-white dark:from-slate-950 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-20 bg-gradient-to-l from-white dark:from-slate-950 to-transparent"
      />

      <div className="services-marquee-wrapper py-2">
        <div className="services-marquee-track gap-5 sm:gap-6 px-4">
          {items.map((srv, idx) => (
            <Link
              key={`${srv.id}-${idx}`}
              href={`/book?service=${encodeURIComponent(srv.slug)}`}
              className="group relative flex flex-col w-[310px] sm:w-[390px] lg:w-[420px] shrink-0 overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-slate-900 shadow-lg shadow-slate-900/10 transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.03] hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-900/25"
            >
              {/* Full-Bleed Big Service Photo */}
              <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-slate-900">
                <Image
                  src={getServiceImage(srv.slug, srv.category)}
                  alt={srv.name}
                  fill
                  sizes="(max-width: 640px) 310px, 420px"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
                />
                {/* Crisp Gradient Overlay */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/35 to-slate-950/15"
                />

                {/* Top Badges */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/95 dark:bg-slate-950/85 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-slate-900 dark:text-slate-100 shadow-sm">
                    {srv.category}
                  </span>
                  {srv.popular && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow-sm">
                      <Sparkles className="h-3 w-3" />
                      Popular
                    </span>
                  )}
                </div>

                {/* Bottom Overlay: Service Title, Time, Price & Action Arrow */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        <Clock className="h-3 w-3 text-indigo-300" />
                        {srv.estimated_time}
                      </span>
                      <span className="rounded-full bg-indigo-500/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                        {srv.price_label}
                      </span>
                    </div>
                    <p className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate drop-shadow-sm">
                      {srv.name}
                    </p>
                    <p className="text-xs text-slate-200/90 line-clamp-1">
                      {srv.description}
                    </p>
                  </div>

                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-md transition-all duration-300 group-hover:bg-indigo-500 group-hover:text-white group-hover:rotate-12">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
