import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerSession } from "@/lib/local-auth";
import { readDb, writeDb } from "@/lib/local-store";
import { slugifyServiceName } from "@/lib/validation";
import { ServiceCategory } from "@/types";

const VALID_CATEGORIES: ServiceCategory[] = [
  "Government Services",
  "Education Services",
  "Digital Services",
  "Other Services",
];

export async function GET(req: NextRequest) {
  const includeInactive =
    req.nextUrl.searchParams.get("includeInactive") === "true";
  const session = await getServerSession();
  const db = readDb();

  const list =
    includeInactive && session?.role === "admin"
      ? db.services
      : db.services.filter((s) => s.is_active);

  return NextResponse.json({
    services: [...list].sort((a, b) => a.sort_order - b.sort_order),
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "") as ServiceCategory;
    const description = String(body.description || "").trim();
    const icon = String(body.icon || "FileText").trim();
    const estimated_time = String(body.estimated_time || "15-30 mins").trim();
    const price_label = String(body.price_label || "Standard Fee").trim();
    const popular = Boolean(body.popular);
    const is_active = body.is_active !== false;

    if (!name || !description || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Name, valid category, and description are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    const now = new Date().toISOString();
    const baseSlug = slugifyServiceName(name);
    const slug = db.services.some((s) => s.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomInt(100, 999)}`
      : baseSlug;

    const maxOrder = db.services.reduce(
      (max, item) => Math.max(max, item.sort_order || 0),
      0
    );

    const created = {
      id: `srv-${crypto.randomUUID()}`,
      slug,
      name,
      category,
      description,
      icon,
      estimated_time,
      price_label,
      popular,
      is_active,
      sort_order: maxOrder + 1,
      created_at: now,
      updated_at: now,
    };

    db.services.push(created);
    writeDb(db);
    return NextResponse.json({ service: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create service." },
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
    if (!id) {
      return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
    }

    const db = readDb();
    const idx = db.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    const current = db.services[idx];
    const nextCategory = body.category
      ? (String(body.category) as ServiceCategory)
      : current.category;
    if (!VALID_CATEGORIES.includes(nextCategory)) {
      return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    }

    db.services[idx] = {
      ...current,
      name: body.name ? String(body.name).trim() : current.name,
      category: nextCategory,
      description: body.description
        ? String(body.description).trim()
        : current.description,
      icon: body.icon ? String(body.icon).trim() : current.icon,
      estimated_time: body.estimated_time
        ? String(body.estimated_time).trim()
        : current.estimated_time,
      price_label: body.price_label
        ? String(body.price_label).trim()
        : current.price_label,
      popular:
        typeof body.popular === "boolean" ? body.popular : current.popular,
      is_active:
        typeof body.is_active === "boolean"
          ? body.is_active
          : current.is_active,
      updated_at: new Date().toISOString(),
    };

    writeDb(db);
    return NextResponse.json({ service: db.services[idx] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update service." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }

  const db = readDb();
  const prevLen = db.services.length;
  db.services = db.services.filter((s) => s.id !== id);
  if (db.services.length === prevLen) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }
  writeDb(db);
  return NextResponse.json({ ok: true });
}
