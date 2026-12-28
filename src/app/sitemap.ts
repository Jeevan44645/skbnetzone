import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://skbnetzone.com";
  const now = "2026-12-18";
  return [
    { url: `${baseUrl}/`, lastModified: now, priority: 1.0 },
    { url: `${baseUrl}/services`, lastModified: now, priority: 0.9 },
    { url: `${baseUrl}/book`, lastModified: now, priority: 0.9 },
    { url: `${baseUrl}/track`, lastModified: now, priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, priority: 0.8 },
    { url: `${baseUrl}/login`, lastModified: now, priority: 0.6 },
    { url: `${baseUrl}/register`, lastModified: now, priority: 0.6 },
  ];
}
