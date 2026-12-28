import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  MapPin,
  MessageCircle,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { ServicesCatalog } from "@/components/ServicesCatalog";
import { ServicesSlideBar } from "@/components/ServicesSlideBar";
import { ContactSection } from "@/components/ContactSection";
import { SITE_CONFIG, getWhatsAppUrl } from "@/config/site";

const WHY_CHOOSE_US = [
  {
    icon: Zap,
    title: "Fast & Accurate Processing",
    desc: "Quick turnaround on PAN, Passport, Exam forms, and printouts with double-checked data entry.",
    span: "md:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "Privacy First",
    desc: "We never store your Aadhaar numbers, OTPs, or passwords online.",
    span: "",
  },
  {
    icon: FileCheck2,
    title: "20+ Services Under One Roof",
    desc: "Government portals, exams, printing, scanning, lamination, and travel tickets.",
    span: "",
  },
  {
    icon: Clock,
    title: "Online Booking & Live Tracking",
    desc: "Reserve your slot online, get an instant Booking ID, and track status anytime.",
    span: "md:col-span-2",
  },
  {
    icon: Award,
    title: "Transparent Pricing",
    desc: "Clear nominal service charges with printed receipts and zero hidden fees.",
    span: "",
  },
  {
    icon: Users,
    title: "Guided Counter Support",
    desc: "Friendly hands-on help for students, families, senior citizens, and professionals.",
    span: "",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: CalendarCheck,
    title: "Select Service & Book Slot",
    desc: "Pick any of our 20+ services, choose your preferred date, and optionally attach documents for printing.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Get Instant Booking ID",
    desc: "Receive a unique Booking ID immediately to skip counter queues and track live milestones.",
  },
  {
    step: "03",
    icon: CheckCircle2,
    title: "Visit Counter or Track Online",
    desc: "Our operator completes your form, print, or ticket and updates your status in real time.",
  },
];

const TESTIMONIALS = [
  {
    name: "Rohit Verma",
    initials: "RV",
    role: "Competitive Exam Aspirant",
    service: "Online Exam Applications",
    quote:
      "I always fill my SSC and Railway forms at SKB NETZONE. They resize photos and signatures accurately and verify every field before final submission.",
  },
  {
    name: "Sunita Devi",
    initials: "SD",
    role: "Local Resident",
    service: "PAN & Certificate Services",
    quote:
      "Very polite and trustworthy staff. My income certificate and PAN correction were completed smoothly without any confusion or extra trips.",
  },
  {
    name: "Ankit Mehra",
    initials: "AM",
    role: "College Student",
    service: "Resume & Colour Printing",
    quote:
      "Booked my resume creation and colour printouts online, got my Booking ID immediately, and picked up crisp prints right on time!",
  },
];

const HERO_QUICK_SERVICES = [
  { label: "PAN Card", slug: "pan-card-application" },
  { label: "Exam Forms", slug: "online-exam-applications" },
  { label: "Printing & Copy", slug: "printing-and-photocopy" },
  { label: "Train Tickets", slug: "train-and-bus-ticket-booking" },
];

export default function HomePage() {
  return (
    <div className="overflow-x-hidden bg-[#f8fafc] dark:bg-slate-950">
      {/* UNIFIED COMPACT HERO CARD — Fits Above the Fold With Service Hoverboard */}
      <section className="relative bento-grid-bg pt-2 sm:pt-3 pb-4">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Compact Integrated Hero Card with Full-Bleed Background Photo */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-slate-950 shadow-xl shadow-slate-900/10 animate-fade-up group">
            <Image
              src="/images/hero-cafe.jpg"
              alt="Cozy modern workstations inside SKB NETZONE cyber cafe"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
            />
            {/* Directional Scrim for Crisp Readability */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-slate-950/30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20"
            />

            <div className="relative z-10 p-5 sm:p-7 lg:px-10 lg:py-7 flex flex-col justify-between gap-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="max-w-2xl space-y-2.5">
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Open Today • Mon–Sat 8:30 AM – 8:30 PM</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] leading-[1.04] text-white">
                    SKB{" "}
                    <span className="bg-gradient-to-r from-indigo-300 via-sky-200 to-white bg-clip-text text-transparent">
                      NETZONE
                    </span>
                  </h1>

                  <p className="text-sm sm:text-[15px] text-slate-200/95 max-w-xl leading-snug">
                    Government portals, exam forms, high-speed printing & travel
                    bookings with instant online slot booking and live tracking.
                  </p>
                </div>

                {/* Compact Right-Side CTA Cluster */}
                <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0">
                  <Link
                    href="/book"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-indigo-50 text-slate-950 px-5 py-2.5 text-sm font-bold shadow-md transition-all hover:-translate-y-0.5"
                  >
                    Book a Service
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="flex items-center gap-2">
                    <a
                      href="#services"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap"
                    >
                      All 20 Services
                    </a>
                    <Link
                      href="/track"
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 px-3.5 py-2 text-xs font-semibold text-indigo-100 transition-colors whitespace-nowrap"
                    >
                      <SearchCheck className="h-3.5 w-3.5" />
                      Track
                    </Link>
                  </div>
                </div>
              </div>

              {/* Slim Bottom Bar: Popular Pills + Location/Map */}
              <div className="pt-3 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-300/90 mr-1">
                    Popular:
                  </span>
                  {HERO_QUICK_SERVICES.map((qs) => (
                    <Link
                      key={qs.slug}
                      href={`/book?service=${encodeURIComponent(qs.slug)}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white transition-colors"
                    >
                      {qs.label}
                      <ArrowUpRight className="h-3 w-3 opacity-80" />
                    </Link>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-[11px] font-medium text-slate-200 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-indigo-300" />
                    Hebbal 1st Stage, Mysuru
                  </span>
                  <a
                    href={SITE_CONFIG.mapExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-white text-slate-950 px-2.5 py-1 text-[11px] font-bold shadow-sm transition-colors"
                  >
                    Map
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BIG SERVICE HOVERBOARD — Immediately Visible With Name Card */}
      <ServicesSlideBar />

      {/* BENTO STATS & QUICK ACTION STRIP */}
      <section className="py-8 sm:py-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bento-card rounded-2xl p-4 sm:p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-none">
                20+
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Active Digital Services
              </p>
            </div>
          </div>

          <div className="bento-card rounded-2xl p-4 sm:p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-none">
                15 min
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Avg. Counter Time
              </p>
            </div>
          </div>

          <div className="bento-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-950 dark:text-white leading-tight">
                  100% Privacy-Safe
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Zero Aadhaar or OTPs stored
                </p>
              </div>
            </div>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center h-9 w-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <Link
            href="/book"
            className="bento-card group rounded-3xl p-5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm group-hover:scale-105 transition-transform">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Online Service Booking
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reserve slot & get instant Booking ID
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
          </Link>

          <Link
            href="/track"
            className="bento-card group rounded-3xl p-5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 dark:bg-slate-800 text-white shadow-sm group-hover:scale-105 transition-transform">
                <SearchCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Track Enquiry Status
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Live 3-step progress with Booking ID
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
          </Link>

          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="bento-card group rounded-3xl p-5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm group-hover:scale-105 transition-transform">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Instant WhatsApp Help
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ask documents, fees, or print timing
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
          </a>
        </div>
      </section>

      {/* FULL SERVICES DIRECTORY */}
      <section
        id="services"
        className="py-16 sm:py-20 bg-white dark:bg-slate-950/60 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Service Directory
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                All Government, Education, Digital & Travel Services
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
              Search by keyword or filter by category and book any service
              online in under a minute.
            </p>
          </div>

          <ServicesCatalog />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Three simple steps to get done
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bento-card rounded-3xl p-7 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                      STEP {item.step}
                    </span>
                  </div>
                  <div className="mt-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US — Asymmetric Bento Grid */}
      <section className="py-16 sm:py-20 border-t border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-950/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Why SKB NETZONE
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Built for speed, accuracy & peace of mind
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`bento-card rounded-3xl p-7 ${item.span}`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT BENTO SECTION */}
      <section id="about" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl bg-slate-950 text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between shadow-xl border border-slate-800">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  About SKB NETZONE
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Empowering citizens & students with hassle-free digital access.
                </h2>
                <p className="text-slate-300 leading-relaxed max-w-xl">
                  SKB NETZONE is a modern cyber cafe and online service hub
                  equipped with high-speed fiber internet, laser colour printers,
                  HD document scanners, and experienced operators who guide you
                  through every online portal cleanly.
                </p>
              </div>
              <ul className="mt-8 space-y-3 text-sm text-slate-200">
                {[
                  "Dedicated workstations for error-free government & scholarship filings",
                  "Strict data hygiene: temporary files cleared & no Aadhaar/OTPs stored",
                  "Customer Portal to check past bookings and live application milestones",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-5">
              <div className="col-span-2 bento-card rounded-3xl p-7 flex flex-col justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Security & Service Promise
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Protected Workflow • Printed Acknowledgements
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 mt-6">
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:text-slate-950 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    Book a Slot
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 transition-colors"
                  >
                    Create Account
                  </Link>
                </div>
              </div>

              <div className="bento-card rounded-3xl p-6">
                <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  6+ Yrs
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  Community Service
                </p>
              </div>
              <div className="bento-card rounded-3xl p-6">
                <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  Same Day
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  Prints & Forms
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 sm:py-20 bg-white dark:bg-slate-950/50 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Testimonials
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Trusted by students, families & professionals
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bento-card flex flex-col justify-between rounded-3xl p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 truncate max-w-[160px]">
                      {t.service}
                    </span>
                  </div>
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION + GOOGLE MAPS */}
      <ContactSection />
    </div>
  );
}
