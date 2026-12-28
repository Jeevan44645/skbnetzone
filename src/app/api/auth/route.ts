import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import {
  getServerSession,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/local-auth";
import { readDb, sanitizePublicUser, writeDb } from "@/lib/local-store";
import { isValidEmail, isValidMobile, normalizeMobile } from "@/lib/validation";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: sanitizePublicUser(user) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "logout") {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    const db = readDb();

    if (action === "login") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");

      if (!email || !password) {
        return NextResponse.json(
          { error: "Email and password are required." },
          { status: 400 }
        );
      }

      const found = db.users.find((u) => u.email.toLowerCase() === email);
      if (!found || !verifyPassword(password, found.password_hash)) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const token = signSessionToken({ userId: found.id, role: found.role });
      const res = NextResponse.json({ user: sanitizePublicUser(found) });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    if (action === "register") {
      const full_name = String(body.full_name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const mobileRaw = String(body.mobile || "").trim();
      const password = String(body.password || "");
      const address = String(body.address || "").trim();

      if (full_name.length < 2) {
        return NextResponse.json(
          { error: "Please enter your full name." },
          { status: 400 }
        );
      }
      if (!email || !isValidEmail(email)) {
        return NextResponse.json(
          { error: "Please enter a valid email address." },
          { status: 400 }
        );
      }
      if (!isValidMobile(mobileRaw)) {
        return NextResponse.json(
          { error: "Please enter a valid 10-digit mobile number." },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 }
        );
      }

      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      const now = new Date().toISOString();
      const newUser = {
        id: `user-${crypto.randomUUID()}`,
        full_name,
        email,
        mobile: normalizeMobile(mobileRaw),
        address,
        role: "customer" as const,
        password_hash: hashPassword(password),
        created_at: now,
        updated_at: now,
      };

      db.users.push(newUser);
      writeDb(db);

      const token = signSessionToken({ userId: newUser.id, role: "customer" });
      const res = NextResponse.json(
        { user: sanitizePublicUser(newUser) },
        { status: 201 }
      );
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process authentication request." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const full_name = String(body.full_name || "").trim();
    const mobileRaw = String(body.mobile || "").trim();
    const address = String(body.address || "").trim();

    if (full_name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!isValidMobile(mobileRaw)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const db = readDb();
    const idx = db.users.findIndex((u) => u.id === session.userId);
    if (idx === -1) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    db.users[idx] = {
      ...db.users[idx],
      full_name,
      mobile: normalizeMobile(mobileRaw),
      address,
      updated_at: new Date().toISOString(),
    };
    writeDb(db);

    return NextResponse.json({ user: sanitizePublicUser(db.users[idx]) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
