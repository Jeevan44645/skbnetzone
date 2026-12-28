import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerSession } from "@/lib/local-auth";
import { readDb, writeDb } from "@/lib/local-store";
import {
  detectSensitiveCredentials,
  isValidEmail,
  isValidMobile,
  normalizeMobile,
} from "@/lib/validation";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const messages = [...db.contact_messages].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const mobileRaw = String(body.mobile || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "General Enquiry").trim();
    const message = String(body.message || "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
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
    if (message.length < 5) {
      return NextResponse.json(
        { error: "Please enter your enquiry message (at least 5 characters)." },
        { status: 400 }
      );
    }

    const sensitiveWarning = detectSensitiveCredentials(message);
    if (sensitiveWarning) {
      return NextResponse.json({ error: sensitiveWarning }, { status: 400 });
    }

    const db = readDb();
    const entry = {
      id: `msg-${crypto.randomUUID()}`,
      name,
      mobile: normalizeMobile(mobileRaw),
      email,
      subject,
      message,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    db.contact_messages.push(entry);
    writeDb(db);

    return NextResponse.json({ message: entry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to send message." },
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
    const is_read = Boolean(body.is_read);
    const db = readDb();
    const idx = db.contact_messages.findIndex((m) => m.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }
    db.contact_messages[idx] = { ...db.contact_messages[idx], is_read };
    writeDb(db);
    return NextResponse.json({ message: db.contact_messages[idx] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update message." },
      { status: 500 }
    );
  }
}
