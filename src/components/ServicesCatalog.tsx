"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { ServiceCategory, ServiceItem } from "@/types";
import { fetchServices } from "@/lib/data-client";
import { DEFAULT_SERVICES } from "@/lib/default-services";
import { getServiceImage } from "@/lib/service-images";
import { ServiceIcon } from "./ServiceIcon";
import { getWhatsAppUrl } from "@/config/site";

const CATEGORIES: ("All" | ServiceCategory)[] = [
  "All",
  "Government Services",
  "Education Services",
  "Digital Services",
  "Other Services",
];

const CATEGORY_BADGE_STYLES: Record<ServiceCategory, string> = {
  "Government Services":
    "bg-white/95 text-indigo-700 border-indigo-200/80 dark:bg-slate-900/90 dark:text-indigo-300 dark:border-indigo-800/70",
  "Education Services":
    "bg-white/95 text-blue-700 border-blue-200/80 dark:bg-slate-900/90 dark:text-blue-300 dark:border-blue-800/70",
  "Digital Services":
    "bg-white/95 text-sky-700 border-sky-200/80 dark:bg-slate-900/90 dark:text-sky-300 dark:border-sky-800/70",
  "Other Services":
    "bg-white/95 text-slate-700 border-slate-200/80 dark:bg-slate-900/90 dark:text-slate-300 dark:border-slate-700/70",
};

export function ServicesCatalog({
  initialServices,
}: {
  initialServices?: ServiceItem[];
}) {
  const [services, setServices] = useState<ServiceItem[]>(
    initialServices || DEFAULT_SERVICES
  );
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<"All" | ServiceCategory>(
    "All"
  );
  const [popularOnly, setPopularOnly] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchServices(false)
      .then((list) => {
        if (mounted && list.length > 0) setServices(list);
      })
      .catch(() => {
        // Keep seeded defaults if offline or backend unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((srv) => {
      const matchesCat =
        activeCategory === "All" || srv.category === activeCategory;
      const matchesPopular = !popularOnly || srv.popular;
      const matchesSearch =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q) ||
        srv.category.toLowerCase().includes(q);
      return matchesCat && matchesPopular && matchesSearch;
    });
  }, [services, search, activeCategory, popularOnly]);

  return (
    <div className="space-y-8">
      {/* Clean Bento Filter Bar */}
      <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services (e.g., PAN Card, Exam, Printing, Passport)..."
              aria-label="Search services"
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPopularOnly((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                popularOnly
                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-slate-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Popular Only
            </button>

            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-900 dark:text-white">
                {filtered.length}
              </span>{" "}
              of {services.length}
            </p>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const count =
              cat === "All"
                ? services.length
                : services.filter((s) => s.category === cat).length;
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold transition-all ${
                  active
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm"
                    : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{cat === "All" ? "All Services" : cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? "bg-white/20 dark:bg-slate-900/15 text-white dark:text-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bento Service Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 p-12 text-center">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No matching services found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search filter or ask us directly on WhatsApp.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
                setPopularOnly(false);
              }}
              className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2 text-sm font-semibold hover:bg-indigo-600 transition-colors"
            >
              Reset Filters
            </button>
            <a
              href={getWhatsAppUrl(`Hello SKB NETZONE, I need help with: ${search}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
            >
              <MessageCircle className="h-4 w-4" />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv) => {
            const imgSrc = getServiceImage(srv.slug, srv.category);
            return (
              <article
                key={srv.id}
                className="bento-card group overflow-hidden flex flex-col justify-between rounded-3xl p-2.5"
              >
                {/* Framed Rounded Photo (Apple-style inner inset) */}
                <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900">
                  <Image
                    src={imgSrc}
                    alt={srv.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-108"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
                  />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md shadow-xs ${
                        CATEGORY_BADGE_STYLES[srv.category]
                      }`}
                    >
                      {srv.category}
                    </span>
                    {srv.popular && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 shadow-xs">
                        <Sparkles className="h-3 w-3" />
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 dark:bg-slate-950/85 backdrop-blur-md text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <ServiceIcon name={srv.icon} className="h-4 w-4" />
                    </div>
                    <span className="rounded-full bg-white/95 dark:bg-slate-950/90 backdrop-blur-md px-3 py-1 text-xs font-extrabold text-slate-900 dark:text-white shadow-sm">
                      {srv.price_label}
                    </span>
                  </div>
                </div>

                {/* Card Copy */}
                <div className="flex flex-1 flex-col justify-between p-4 pt-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors tracking-tight">
                      {srv.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                        <Clock className="h-3.5 w-3.5 text-indigo-500" />
                        {srv.estimated_time}
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        Same-Day Counter
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/book?service=${encodeURIComponent(srv.slug)}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-100 text-white dark:text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all"
                      >
                        Book Service
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={getWhatsAppUrl(
                          `Hello SKB NETZONE, I want to enquire about "${srv.name}".`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Enquire about ${srv.name} on WhatsApp`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
