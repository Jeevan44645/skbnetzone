import React from "react";
import type { Metadata } from "next";
import { ServicesCatalog } from "@/components/ServicesCatalog";

export const metadata: Metadata = {
  title: "Digital Services",
  description:
    "Explore Government, Education, Digital Printing, and Travel services at SKB NETZONE.",
};

export default function ServicesPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300">
            Service Directory
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A1628] dark:text-white tracking-tight">
            Services at SKB NETZONE
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Browse all 20+ services across Government, Education, Digital, and
            Travel categories and book your counter slot online.
          </p>
        </div>
        <ServicesCatalog />
      </div>
    </div>
  );
}
