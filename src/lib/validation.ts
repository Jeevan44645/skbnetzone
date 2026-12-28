export const ALLOWED_UPLOAD_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return digits.slice(-10);
  }
  return digits.slice(-10);
}

export function isValidMobile(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  return /^(?:91)?[6-9]\d{9}$/.test(digits) || /^\d{10}$/.test(digits);
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Security guard: prevents storing Aadhaar numbers, OTPs, or passwords
 * in booking requirements or contact messages.
 */
export function detectSensitiveCredentials(text: string): string | null {
  if (!text) return null;
  const trimmed = text.trim();

  // Detect 12-digit Aadhaar-like pattern (e.g. 1234 5678 9012 or 1234-5678-9012 or 123456789012)
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(trimmed)) {
    return "For your security, please do not enter a 12-digit Aadhaar number in online forms. Bring your ID in person or share details at the counter.";
  }

  // Detect explicit OTP or password sharing
  if (/\b(otp|one[\s-]?time[\s-]?password)\s*[:=-]?\s*\d{4,8}\b/i.test(trimmed)) {
    return "For your security, never enter OTPs in forms. S K B Net Zone staff will never ask you to store OTPs online.";
  }

  if (/\b(password|passcode|atm\s*pin|upi\s*pin)\s*[:=-]\s*\S+/i.test(trimmed)) {
    return "For your security, do not include passwords or PINs in your request notes.";
  }

  return null;
}

export function validateUploadFileMeta(
  fileName: string,
  mimeType: string,
  sizeBytes: number
): string | null {
  if (!fileName) return "Invalid file name.";
  const lower = fileName.toLowerCase();
  const hasAllowedExt = ALLOWED_UPLOAD_EXTENSIONS.some((ext) =>
    lower.endsWith(ext)
  );
  if (!hasAllowedExt) {
    return "Only PDF, JPG, JPEG, PNG, or WEBP files are allowed.";
  }
  if (
    mimeType &&
    !ALLOWED_UPLOAD_MIME_TYPES.includes(
      mimeType as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number]
    )
  ) {
    return "Unsupported file MIME type. Upload PDF or image files only.";
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_SIZE_BYTES) {
    return "File size must be between 1 byte and 5 MB.";
  }
  return null;
}

export function sanitizeFileName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 100);
}

export function slugifyServiceName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
