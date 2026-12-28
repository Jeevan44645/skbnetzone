"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/config/site";
import { submitContactMessage } from "@/lib/data-client";
import { useToast } from "./Providers";

const QUICK_SUBJECTS = [
  "PAN / Govt Form",
  "Exam / Scholarship",
  "Printing / Lamination",
  "Ticket Booking",
];

export function ContactSection() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Service Enquiry");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSending(true);
      await submitContactMessage({ name, mobile, email, subject, message });
      showToast(
        "success",
        "Message Sent!",
        "Thank you for contacting SKB NETZONE. We will reply shortly."
      );
      setName("");
      setMobile("");
      setEmail("");
      setMessage("");
    } catch (err) {
      showToast(
        "error",
        "Could Not Send Message",
        err instanceof Error ? err.message : "Please check your inputs."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-20 bg-[#f8fafc] dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Contact & Location
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Visit SKB NETZONE or send an enquiry
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
            Questions about documents, fees, or urgent printing? Call, message
            on WhatsApp, or drop by our Mysuru center.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Contact Details Bento Column */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bento-card rounded-3xl p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Address
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1 leading-snug">
                  {SITE_CONFIG.address}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {SITE_CONFIG.city}
                </p>
              </div>
            </div>

            <div className="bento-card rounded-3xl p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Phone & Email
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={`tel:+${SITE_CONFIG.phoneRaw}`}
                    className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 transition-colors"
                  >
                    {SITE_CONFIG.phoneDisplay}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(SITE_CONFIG.phoneDisplay);
                      setCopiedPhone(true);
                      setTimeout(() => setCopiedPhone(false), 1800);
                    }}
                    title="Copy mobile number"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1 text-slate-400 hover:text-indigo-600"
                  >
                    {copiedPhone ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 mt-1"
                >
                  <Mail className="h-3 w-3" />
                  {SITE_CONFIG.email}
                </a>
              </div>
            </div>

            <div className="sm:col-span-2 bento-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">
                    Opening Hours
                  </p>
                  {SITE_CONFIG.hours.map((h) => (
                    <p
                      key={h.day}
                      className="text-slate-600 dark:text-slate-400"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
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
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 text-sm font-semibold shadow-sm transition-colors shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
            </div>

            {/* Map Bento Card */}
            <div className="sm:col-span-2 bento-card overflow-hidden rounded-3xl p-2">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Google Maps — SKB NETZONE
                </span>
                <a
                  href={SITE_CONFIG.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Open Directions
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="h-56 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900">
                <iframe
                  title="SKB NETZONE Location Map"
                  src={SITE_CONFIG.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Enquiry Form Bento Card */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="bento-card h-full rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                    Send a quick enquiry
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Messages go directly to our counter team for a fast reply.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-mobile"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="contact-mobile"
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., PAN Card documents"
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">
                    Quick topic:
                  </span>
                  {QUICK_SUBJECTS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSubject(topic)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                        subject === topic
                          ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-300"
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Your Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you today? (Please do not include Aadhaar numbers or OTPs)"
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-100 disabled:opacity-60 text-white dark:text-slate-950 py-3.5 px-6 text-sm font-semibold shadow-sm transition-all"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Enquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
