import { ServiceCategory } from "@/types";

const SLUG_IMAGE_MAP: Record<string, string> = {
  // Government Services
  "pan-card-application": "/images/services/gov-services.jpg",
  "voter-id-application": "/images/services/gov-services.jpg",
  "passport-application-assistance": "/images/services/passport-cert.jpg",
  "government-certificate-applications": "/images/services/passport-cert.jpg",
  "online-government-forms": "/images/services/gov-services.jpg",

  // Education Services
  "online-exam-applications": "/images/services/edu-exams.jpg",
  "college-admission-applications": "/images/services/edu-exams.jpg",
  "scholarship-applications": "/images/services/edu-exams.jpg",
  "exam-results": "/images/services/edu-exams.jpg",
  "hall-ticket-downloads": "/images/services/dig-printing.jpg",
  "resume-creation": "/images/services/edu-resume.jpg",

  // Digital Services
  "printing-and-photocopy": "/images/services/dig-printing.jpg",
  "scanning-documents": "/images/services/dig-printing.jpg",
  "colour-printing": "/images/services/dig-printing.jpg",
  "lamination": "/images/services/passport-cert.jpg",
  "typing-services": "/images/services/edu-resume.jpg",
  "pdf-editing-and-conversion": "/images/services/edu-resume.jpg",

  // Other Services
  "train-and-bus-ticket-booking": "/images/services/oth-travel.jpg",
  "flight-ticket-assistance": "/images/services/oth-bills-flight.jpg",
  "online-bill-payments": "/images/services/oth-bills-flight.jpg",
};

const CATEGORY_FALLBACK_MAP: Record<ServiceCategory, string> = {
  "Government Services": "/images/services/gov-services.jpg",
  "Education Services": "/images/services/edu-exams.jpg",
  "Digital Services": "/images/services/dig-printing.jpg",
  "Other Services": "/images/services/oth-travel.jpg",
};

export function getServiceImage(
  slug: string,
  category: ServiceCategory
): string {
  return (
    SLUG_IMAGE_MAP[slug] ||
    CATEGORY_FALLBACK_MAP[category] ||
    "/images/hero-cafe.jpg"
  );
}
