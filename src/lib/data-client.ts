"use client";

import {
  AppUser,
  BookingRecord,
  BookingStatusValue,
  ContactMessage,
  ServiceCategory,
  ServiceItem,
} from "@/types";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./supabase";
import {
  detectSensitiveCredentials,
  isValidEmail,
  isValidMobile,
  normalizeMobile,
  sanitizeFileName,
  slugifyServiceName,
  validateUploadFileMeta,
} from "./validation";

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed. Please try again.");
  }
  return data as T;
}

export function getBackendMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export function isSupabaseMode(): boolean {
  return isSupabaseConfigured();
}

// ---------------------------------------------------------------------------
// AUTH & PROFILE
// ---------------------------------------------------------------------------
export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ user: AppUser | null }>("/api/auth");
    return res.user;
  }

  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      id: user.id,
      full_name:
        (user.user_metadata?.full_name as string) ||
        user.email?.split("@")[0] ||
        "Customer",
      email: user.email || "",
      mobile: (user.user_metadata?.mobile as string) || "",
      role: "customer",
      created_at: user.created_at,
    };
  }
  return profile as AppUser;
}

export async function loginUser(
  email: string,
  password: string
): Promise<AppUser> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ user: AppUser }>("/api/auth", {
      method: "POST",
      body: JSON.stringify({ action: "login", email, password }),
    });
    return res.user;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error || !data.user) {
    throw new Error(error?.message || "Invalid email or password.");
  }

  const { data: profile, error: profileErr } = await supabase
    .from("users")
    .select("*")
    .eq("id", data.user.id)
    .single();

  if (profileErr || !profile) {
    throw new Error("Could not load your user profile.");
  }
  return profile as AppUser;
}

export async function registerUser(input: {
  full_name: string;
  email: string;
  mobile: string;
  password: string;
  address?: string;
}): Promise<{ user: AppUser | null; needsEmailConfirmation?: boolean }> {
  if (input.full_name.trim().length < 2) {
    throw new Error("Please enter your full name.");
  }
  if (!isValidEmail(input.email) || !input.email.trim()) {
    throw new Error("Please enter a valid email address.");
  }
  if (!isValidMobile(input.mobile)) {
    throw new Error("Please enter a valid 10-digit mobile number.");
  }
  if (input.password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ user: AppUser }>("/api/auth", {
      method: "POST",
      body: JSON.stringify({ action: "register", ...input }),
    });
    return { user: res.user };
  }

  const supabase = getSupabaseBrowserClient();
  const emailRedirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=/dashboard`
      : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      emailRedirectTo,
      data: {
        full_name: input.full_name.trim(),
        mobile: normalizeMobile(input.mobile),
        address: (input.address || "").trim(),
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }
  if (!data.session) {
    return { user: null, needsEmailConfirmation: true };
  }

  const profile = await getCurrentUser();
  return { user: profile };
}

export async function logoutUser(): Promise<void> {
  if (!isSupabaseConfigured()) {
    await apiJson("/api/auth", {
      method: "POST",
      body: JSON.stringify({ action: "logout" }),
    });
    return;
  }
  const supabase = getSupabaseBrowserClient();
  await supabase.auth.signOut();
}

export async function updateProfile(input: {
  full_name: string;
  mobile: string;
  address?: string;
}): Promise<AppUser> {
  if (input.full_name.trim().length < 2) {
    throw new Error("Full name must be at least 2 characters.");
  }
  if (!isValidMobile(input.mobile)) {
    throw new Error("Please enter a valid 10-digit mobile number.");
  }

  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ user: AppUser }>("/api/auth", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    return res.user;
  }

  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { data, error } = await supabase
    .from("users")
    .update({
      full_name: input.full_name.trim(),
      mobile: normalizeMobile(input.mobile),
      address: (input.address || "").trim(),
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update profile.");
  }
  return data as AppUser;
}

// ---------------------------------------------------------------------------
// SERVICES
// ---------------------------------------------------------------------------
const REMOVED_SERVICE_SLUGS = new Set([
  "aadhaar-related-assistance",
  "passport-size-photos",
  "money-transfer-assistance",
]);

export async function fetchServices(
  includeInactive = false
): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ services: ServiceItem[] }>(
      `/api/services?includeInactive=${includeInactive ? "true" : "false"}`
    );
    return includeInactive
      ? res.services
      : res.services.filter((s) => !REMOVED_SERVICE_SLUGS.has(s.slug));
  }

  const supabase = getSupabaseBrowserClient();
  let query = supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const rows = (data || []) as ServiceItem[];
  return includeInactive
    ? rows
    : rows.filter((s) => !REMOVED_SERVICE_SLUGS.has(s.slug));
}

export async function createService(input: {
  name: string;
  category: ServiceCategory;
  description: string;
  icon: string;
  estimated_time: string;
  price_label: string;
  popular: boolean;
  is_active: boolean;
}): Promise<ServiceItem> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ service: ServiceItem }>("/api/services", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.service;
  }

  const supabase = getSupabaseBrowserClient();
  const slug = `${slugifyServiceName(input.name)}-${Math.floor(100 + Math.random() * 900)}`;
  const { data, error } = await supabase
    .from("services")
    .insert({ ...input, slug })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to create service.");
  return data as ServiceItem;
}

export async function updateService(
  input: Partial<ServiceItem> & { id: string }
): Promise<ServiceItem> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ service: ServiceItem }>("/api/services", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    return res.service;
  }

  const supabase = getSupabaseBrowserClient();
  const { id, ...rest } = input;
  const { data, error } = await supabase
    .from("services")
    .update(rest)
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to update service.");
  return data as ServiceItem;
}

export async function deleteService(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    await apiJson(`/api/services?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return;
  }

  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// BOOKINGS & TRACKING & UPLOADS
// ---------------------------------------------------------------------------
export async function createBooking(
  input: {
    service_id: string;
    service_name: string;
    service_category: string;
    customer_name: string;
    mobile: string;
    email?: string;
    preferred_date: string;
    requirements?: string;
  },
  file?: File | null
): Promise<BookingRecord> {
  if (input.customer_name.trim().length < 2) {
    throw new Error("Please enter your full name.");
  }
  if (!isValidMobile(input.mobile)) {
    throw new Error("Please enter a valid 10-digit mobile number.");
  }
  if (input.email && !isValidEmail(input.email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!input.preferred_date) {
    throw new Error("Please select a preferred date.");
  }

  const sensitiveError = detectSensitiveCredentials(input.requirements || "");
  if (sensitiveError) {
    throw new Error(sensitiveError);
  }

  if (file) {
    const fileError = validateUploadFileMeta(file.name, file.type, file.size);
    if (fileError) throw new Error(fileError);
  }

  if (!isSupabaseConfigured()) {
    const formData = new FormData();
    formData.append("service_id", input.service_id);
    formData.append("customer_name", input.customer_name.trim());
    formData.append("mobile", input.mobile.trim());
    formData.append("email", (input.email || "").trim());
    formData.append("preferred_date", input.preferred_date);
    formData.append("requirements", (input.requirements || "").trim());
    if (file) {
      formData.append("document", file);
    }

    const res = await apiJson<{ booking: BookingRecord }>("/api/bookings", {
      method: "POST",
      body: formData,
    });
    return res.booking;
  }

  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let document_path = "";
  let document_name = "";

  if (file) {
    const folder = user?.id || "guest";
    const storagePath = `bookings/${folder}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error: uploadErr } = await supabase.storage
      .from("booking-documents")
      .upload(storagePath, file, {
        cacheControl: "3600",
        upsert: false,
      });
    if (uploadErr) {
      throw new Error(`Document upload failed: ${uploadErr.message}`);
    }
    document_path = storagePath;
    document_name = file.name;
  }

  const booking_code = `SKB-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const payload = {
    booking_code,
    user_id: user?.id || null,
    service_id: input.service_id || null,
    service_name: input.service_name,
    service_category: input.service_category,
    customer_name: input.customer_name.trim(),
    mobile: normalizeMobile(input.mobile),
    email: (input.email || "").trim(),
    preferred_date: input.preferred_date,
    requirements: (input.requirements || "").trim(),
    document_path,
    document_name,
    status: "pending" as const,
  };

  if (user) {
    const { data, error } = await supabase
      .from("bookings")
      .insert(payload)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to submit booking.");
    }

    return data as BookingRecord;
  }

  // Guest (anon) users have INSERT permission only on public.bookings for privacy,
  // so avoid .select() which triggers a SELECT RLS check.
  const { error } = await supabase.from("bookings").insert(payload);
  if (error) {
    throw new Error(error.message || "Failed to submit booking.");
  }

  const now = new Date().toISOString();
  return {
    id: booking_code,
    ...payload,
    created_at: now,
    updated_at: now,
  } as BookingRecord;
}

export async function trackBooking(
  bookingCode: string,
  mobile: string
): Promise<BookingRecord> {
  if (!bookingCode.trim() || !isValidMobile(mobile)) {
    throw new Error("Enter a valid Booking ID and 10-digit mobile number.");
  }

  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ booking: BookingRecord }>("/api/bookings/track", {
      method: "POST",
      body: JSON.stringify({
        booking_code: bookingCode.trim(),
        mobile: mobile.trim(),
      }),
    });
    return res.booking;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("track_booking_status", {
    p_booking_code: bookingCode.trim(),
    p_mobile: normalizeMobile(mobile),
  });

  if (error) throw new Error(error.message);
  if (!data) {
    throw new Error("No matching booking found. Check your Booking ID and mobile number.");
  }
  return data as BookingRecord;
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ bookings: BookingRecord[] }>("/api/bookings");
    return res.bookings;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, history:booking_status(*)")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data || []) as BookingRecord[]).map((b) => ({
    ...b,
    history: [...(b.history || [])].sort(
      (a, c) =>
        new Date(a.created_at).getTime() - new Date(c.created_at).getTime()
    ),
  }));
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatusValue,
  note?: string
): Promise<BookingRecord> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ booking: BookingRecord }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ id, status, note }),
    });
    return res.booking;
  }

  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error: updateErr } = await supabase
    .from("bookings")
    .update({
      status,
      ...(note ? { admin_notes: note } : {}),
    })
    .eq("id", id);

  if (updateErr) throw new Error(updateErr.message);

  const { error: statusErr } = await supabase.from("booking_status").insert({
    booking_id: id,
    status,
    note:
      note?.trim() ||
      `Status updated to ${status.replace("_", " ")} by S K B Net Zone Admin.`,
    updated_by: user?.id || null,
  });

  if (statusErr) throw new Error(statusErr.message);

  const { data: updated, error: fetchErr } = await supabase
    .from("bookings")
    .select("*, history:booking_status(*)")
    .eq("id", id)
    .single();

  if (fetchErr || !updated) {
    throw new Error(fetchErr?.message || "Failed to refresh booking.");
  }
  return updated as BookingRecord;
}

export async function getDocumentDownloadUrl(
  documentPath: string
): Promise<string> {
  if (!documentPath) return "";
  if (!isSupabaseConfigured()) {
    return `/api/uploads/${encodeURIComponent(documentPath)}`;
  }
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from("booking-documents")
    .createSignedUrl(documentPath, 300);
  if (error || !data?.signedUrl) {
    throw new Error("Could not generate secure document link.");
  }
  return data.signedUrl;
}

// ---------------------------------------------------------------------------
// CUSTOMERS (Admin)
// ---------------------------------------------------------------------------
export async function fetchCustomers(): Promise<AppUser[]> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ customers: AppUser[] }>("/api/admin/customers");
    return res.customers;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", "customer")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as AppUser[];
}

export async function updateCustomer(input: {
  id: string;
  full_name: string;
  mobile: string;
  address?: string;
}): Promise<AppUser> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ customer: AppUser }>("/api/admin/customers", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    return res.customer;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("users")
    .update({
      full_name: input.full_name.trim(),
      mobile: normalizeMobile(input.mobile),
      address: (input.address || "").trim(),
    })
    .eq("id", input.id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to update customer.");
  return data as AppUser;
}

// ---------------------------------------------------------------------------
// CONTACT MESSAGES
// ---------------------------------------------------------------------------
export async function submitContactMessage(input: {
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  message: string;
}): Promise<void> {
  if (input.name.trim().length < 2) {
    throw new Error("Please enter your name.");
  }
  if (!isValidMobile(input.mobile)) {
    throw new Error("Please enter a valid 10-digit mobile number.");
  }
  if (input.email && !isValidEmail(input.email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (input.message.trim().length < 5) {
    throw new Error("Please write a short message (at least 5 characters).");
  }
  const sensitiveErr = detectSensitiveCredentials(input.message);
  if (sensitiveErr) throw new Error(sensitiveErr);

  if (!isSupabaseConfigured()) {
    await apiJson("/api/contact", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return;
  }

  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: input.name.trim(),
    mobile: normalizeMobile(input.mobile),
    email: (input.email || "").trim(),
    subject: (input.subject || "General Enquiry").trim(),
    message: input.message.trim(),
  });
  if (error) throw new Error(error.message);
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ messages: ContactMessage[] }>("/api/contact");
    return res.messages;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as ContactMessage[];
}

export async function markMessageRead(
  id: string,
  is_read: boolean
): Promise<ContactMessage> {
  if (!isSupabaseConfigured()) {
    const res = await apiJson<{ message: ContactMessage }>("/api/contact", {
      method: "PATCH",
      body: JSON.stringify({ id, is_read }),
    });
    return res.message;
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ is_read })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to update message.");
  return data as ContactMessage;
}
