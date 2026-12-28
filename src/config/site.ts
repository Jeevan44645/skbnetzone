const FULL_ADDRESS_QUERY =
  "Masiya's Rd, Lakshmikanth Nagar, Hebbal 1st Stage, Ilavala Hobli, Mysuru, Karnataka 570016";

export const SITE_CONFIG = {
  name: "SKB NETZONE",
  tagline: "SKB NETZONE",
  shortDescription:
    "Trusted neighborhood digital center for Government portals, Exam & Scholarship forms, High-speed Printing, and Travel Bookings.",
  address: "Masiya's Rd, Lakshmikanth Nagar, Hebbal 1st Stage, Ilavala Hobli",
  city: "Mysuru, Karnataka 570016",
  phoneDisplay: "+91 89517 86435",
  phoneRaw: "918951786435",
  whatsappNumber: "918951786435",
  email: "skbnetzone@gmail.com",
  hours: [
    { day: "Monday – Saturday", time: "8:30 AM – 8:30 PM" },
    { day: "Sunday", time: "10:00 AM – 4:00 PM" },
  ],
  mapQuery: FULL_ADDRESS_QUERY,
  mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(FULL_ADDRESS_QUERY)}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
  mapExternalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(FULL_ADDRESS_QUERY)}`,
};

export function getWhatsAppUrl(customMessage?: string): string {
  const text =
    customMessage ||
    "Hello SKB NETZONE, I would like to enquire about your digital services.";
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
