import React from "react";
import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Find SKB NETZONE address, opening hours, WhatsApp support, Google Maps directions, and send an enquiry.",
};

export default function ContactPage() {
  return <ContactSection />;
}
