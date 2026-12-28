import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/local-store";
import { normalizeMobile } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bookingCode = String(body.booking_code || "").trim().toUpperCase();
    const mobile = normalizeMobile(String(body.mobile || ""));

    if (!bookingCode || mobile.length !== 10) {
      return NextResponse.json(
        { error: "Please enter both your Booking ID and 10-digit Mobile Number." },
        { status: 400 }
      );
    }

    const db = readDb();
    const found = db.bookings.find(
      (b) =>
        b.booking_code.toUpperCase() === bookingCode &&
        normalizeMobile(b.mobile) === mobile
    );

    if (!found) {
      return NextResponse.json(
        { error: "No matching booking found. Please check your Booking ID and mobile number." },
        { status: 404 }
      );
    }

    const history = db.booking_status
      .filter((s) => s.booking_id === found.id)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

    return NextResponse.json({
      booking: {
        id: found.id,
        booking_code: found.booking_code,
        service_name: found.service_name,
        service_category: found.service_category,
        customer_name: found.customer_name,
        preferred_date: found.preferred_date,
        status: found.status,
        admin_notes: found.admin_notes,
        document_name: found.document_name,
        created_at: found.created_at,
        updated_at: found.updated_at,
        history,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to check booking status right now." },
      { status: 500 }
    );
  }
}
