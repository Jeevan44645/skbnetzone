import React from "react";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SITE_CONFIG, getWhatsAppUrl } from "@/config/site";

export function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-t border-slate-200/90 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {SITE_CONFIG.shortDescription}
            </p>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>No Aadhaar numbers or OTPs stored online.</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  All Digital Services
                </Link>
              </li>
              <li>
                <Link
                  href="/book"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Book Service Online
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Enquiry Status
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Customer Login
                </Link>
              </li>
              <li>
                <Link
                  href="/login?mode=admin"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Government Portals & PAN / Voter ID
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Online Exams, Admissions & Resumes
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Printing, Scanning & Lamination
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Train, Bus & Flight Ticket Assistance
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Utility Bills & Online Recharges
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Visit & Support
            </h3>
            <div className="flex items-start gap-2.5 text-sm">
              <MapPin className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>
                {SITE_CONFIG.address}, {SITE_CONFIG.city}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Phone className="h-4 w-4 text-indigo-500 shrink-0" />
              <a
                href={`tel:+${SITE_CONFIG.phoneRaw}`}
                className="font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {SITE_CONFIG.phoneDisplay}
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Mail className="h-4 w-4 text-indigo-500 shrink-0" />
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {SITE_CONFIG.email}
              </a>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Clock className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                {SITE_CONFIG.hours.map((h) => (
                  <p key={h.day}>
                    <span className="text-slate-900 dark:text-slate-200 font-semibold">
                      {h.day}:
                    </span>{" "}
                    {h.time}
                  </p>
                ))}
              </div>
            </div>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Fast, Reliable & Secure Online Services</p>
        </div>
      </div>
    </footer>
  );
}
