import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { getServerSession } from "@/lib/local-auth";
import {
  ensureLocalStorageDirs,
  generateBookingCode,
  readDb,
  UPLOADS_DIR,
  writeDb,
} from "@/lib/local-store";
import {
  detectSensitiveCredentials,
  isValidEmail,
  isValidMobile,
  normalizeMobile,
  sanitizeFileName,
  validateUploadFileMeta,
} from "@/lib/validation";
import { BookingRecord, BookingStatusValue } from "@/types";

const VALID_STATUSES: BookingStatusValue[] = [
  "pending",
  "in_progress",
  "completed",
  "cancelled",
];

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const relevantBookings =
    session.role === "admin"
      ? db.bookings
      : db.bookings.filter((b) => b.user_id === session.userId);

  const enriched = relevantBookings
    .map((booking) => ({
      ...booking,
      history: db.booking_status
        .filter((s) => s.booking_id === booking.id)
        .sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        ),
    }))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  return NextResponse.json({ bookings: enriched });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    const contentType = req.headers.get("content-type") || "";

    let service_id = "";
    let customer_name = "";
    let mobileRaw = "";
    let email = "";
    let preferred_date = "";
    let requirements = "";
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      service_id = String(formData.get("service_id") || "");
      customer_name = String(formData.get("customer_name") || "").trim();
      mobileRaw = String(formData.get("mobile") || "").trim();
      email = String(formData.get("email") || "").trim();
      preferred_date = String(formData.get("preferred_date") || "").trim();
      requirements = String(formData.get("requirements") || "").trim();
      const maybeFile = formData.get("document");
      if (maybeFile instanceof File && maybeFile.size > 0) {
        uploadedFile = maybeFile;
      }
    } else {
      const body = await req.json();
      service_id = String(body.service_id || "");
      customer_name = String(body.customer_name || "").trim();
      mobileRaw = String(body.mobile || "").trim();
      email = String(body.email || "").trim();
      preferred_date = String(body.preferred_date || "").trim();
      requirements = String(body.requirements || "").trim();
    }

    if (customer_name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!isValidMobile(mobileRaw)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!preferred_date) {
      return NextResponse.json(
        { error: "Please select a preferred date." },
        { status: 400 }
      );
    }

    const sensitiveWarning = detectSensitiveCredentials(requirements);
    if (sensitiveWarning) {
      return NextResponse.json({ error: sensitiveWarning }, { status: 400 });
    }

    const db = readDb();
    const service = db.services.find(
      (s) => s.id === service_id || s.slug === service_id || s.name === service_id
    );
    if (!service) {
      return NextResponse.json(
        { error: "Please select a valid service." },
        { status: 400 }
      );
    }

    let document_path = "";
    let document_name = "";

    if (uploadedFile) {
      const fileValidationErr = validateUploadFileMeta(
        uploadedFile.name,
        uploadedFile.type,
        uploadedFile.size
      );
      if (fileValidationErr) {
        return NextResponse.json({ error: fileValidationErr }, { status: 400 });
      }
      ensureLocalStorageDirs();
      const safeName = `${Date.now()}-${crypto.randomInt(1000, 9999)}-${sanitizeFileName(
        uploadedFile.name
      )}`;
      const buffer = Buffer.from(await uploadedFile.arrayBuffer());
      fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);
      document_path = safeName;
      document_name = uploadedFile.name;
    }

    const existingCodes = new Set(db.bookings.map((b) => b.booking_code));
    const booking_code = generateBookingCode(existingCodes);
    const now = new Date().toISOString();

    const newBooking: BookingRecord = {
      id: `bkg-${crypto.randomUUID()}`,
      booking_code,
      user_id: session?.userId || null,
      service_id: service.id,
      service_name: service.name,
      service_category: service.category,
      customer_name,
      mobile: normalizeMobile(mobileRaw),
      email,
      preferred_date,
      requirements,
      document_path,
      document_name,
      status: "pending",
      admin_notes: "",
      created_at: now,
      updated_at: now,
    };

    const initialStatus = {
      id: `st-${crypto.randomUUID()}`,
      booking_id: newBooking.id,
      status: "pending" as const,
      note: "Booking request submitted online at S K B Net Zone.",
      updated_by: session?.userId || null,
      created_at: now,
    };

    db.bookings.push(newBooking);
    db.booking_status.push(initialStatus);
    writeDb(db);

    return NextResponse.json(
      { booking: { ...newBooking, history: [initialStatus] } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit service booking." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = String(body.status || "") as BookingStatusValue;
    const note = String(body.note || "").trim();

    if (!id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Valid booking ID and status are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    const idx = db.bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const now = new Date().toISOString();
    db.bookings[idx] = {
      ...db.bookings[idx],
      status,
      admin_notes: note || db.bookings[idx].admin_notes,
      updated_at: now,
    };

    const statusEntry = {
      id: `st-${crypto.randomUUID()}`,
      booking_id: id,
      status,
      note:
        note ||
        `Status updated to ${status.replace("_", " ")} by S K B Net Zone Admin.`,
      updated_by: session.userId,
      created_at: now,
    };
    db.booking_status.push(statusEntry);
    writeDb(db);

    const history = db.booking_status
      .filter((s) => s.booking_id === id)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

    return NextResponse.json({
      booking: { ...db.bookings[idx], history },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update booking status." },
      { status: 500 }
    );
  }
}
