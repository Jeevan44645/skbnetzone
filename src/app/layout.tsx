import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";

export const metadata: Metadata = {
  title: {
    default: "SKB NETZONE | Digital Service Center, Mysuru",
    template: "%s | SKB NETZONE",
  },
  description:
    "SKB NETZONE in Mysuru offers PAN Card, Passport, Voter ID, Online Exam & Scholarship forms, Printing, Scanning, Lamination, and Travel Ticket Bookings.",
  keywords: [
    "SKB NETZONE",
    "S K B Net Zone",
    "Cyber Cafe Mysuru",
    "Digital Service Center Hebbal Mysuru",
    "PAN Card Application",
    "Online Exam Forms",
    "Printing and Photocopy",
    "Train Ticket Booking",
  ],
  openGraph: {
    title: "SKB NETZONE",
    description:
      "Fast, accurate, and secure digital, government, education, and travel services with online booking and status tracking.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#f8fafc] dark:bg-[#060e1b] text-[#0A1628] dark:text-slate-100">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloatingButton />
        </Providers>
      </body>
    </html>
  );
}
