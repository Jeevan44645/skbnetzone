import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/local-auth";
import { readDb, sanitizePublicUser, writeDb } from "@/lib/local-store";
import { isValidMobile, normalizeMobile } from "@/lib/validation";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const customers = db.users
    .filter((u) => u.role === "customer")
    .map((u) => sanitizePublicUser(u))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  return NextResponse.json({ customers });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const full_name = String(body.full_name || "").trim();
    const mobileRaw = String(body.mobile || "").trim();
    const address = String(body.address || "").trim();

    if (!id || full_name.length < 2 || !isValidMobile(mobileRaw)) {
      return NextResponse.json(
        { error: "Valid customer ID, name, and 10-digit mobile are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    db.users[idx] = {
      ...db.users[idx],
      full_name,
      mobile: normalizeMobile(mobileRaw),
      address,
      updated_at: new Date().toISOString(),
    };
    writeDb(db);

    return NextResponse.json({ customer: sanitizePublicUser(db.users[idx]) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update customer." },
      { status: 500 }
    );
  }
}
