import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  AppUser,
  BookingRecord,
  BookingStatusEntry,
  ContactMessage,
  ServiceItem,
} from "@/types";
import { DEFAULT_SERVICES } from "./default-services";
import { hashPassword } from "./local-auth";

export interface StoredUser extends AppUser {
  password_hash: string;
}

export interface LocalDatabase {
  users: StoredUser[];
  services: ServiceItem[];
  bookings: BookingRecord[];
  booking_status: BookingStatusEntry[];
  contact_messages: ContactMessage[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function createInitialDatabase(): LocalDatabase {
  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
  const todayDate = new Date().toISOString().slice(0, 10);
  const tomorrowDate = new Date(Date.now() + 86400000)
    .toISOString()
    .slice(0, 10);

  const users: StoredUser[] = [
    {
      id: "user-admin-1",
      full_name: "S K B Admin",
      email: "admin@skbnetzone.com",
      mobile: "9876543210",
      address: "S K B Net Zone Head Desk",
      role: "admin",
      password_hash: hashPassword("Admin@SKB2026"),
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: "user-cust-1",
      full_name: "Rahul Sharma",
      email: "rahul@example.com",
      mobile: "9811122233",
      address: "Sector 4, Main Market",
      role: "customer",
      password_hash: hashPassword("Customer@123"),
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: "user-cust-2",
      full_name: "Priya Verma",
      email: "priya@example.com",
      mobile: "9822233344",
      address: "Station Road, Block B",
      role: "customer",
      password_hash: hashPassword("Customer@123"),
      created_at: yesterday,
      updated_at: yesterday,
    },
  ];

  const bookings: BookingRecord[] = [
    {
      id: "bkg-101",
      booking_code: "SKB-2026-1042",
      user_id: "user-cust-1",
      service_id: "srv-gov-1",
      service_name: "PAN Card Application",
      service_category: "Government Services",
      customer_name: "Rahul Sharma",
      mobile: "9811122233",
      email: "rahul@example.com",
      preferred_date: tomorrowDate,
      requirements: "Name correction and new e-PAN print required.",
      document_path: "",
      document_name: "",
      status: "in_progress",
      admin_notes: "Application verified; awaiting acknowledgement print.",
      created_at: yesterday,
      updated_at: now,
    },
    {
      id: "bkg-102",
      booking_code: "SKB-2026-1043",
      user_id: "user-cust-1",
      service_id: "srv-edu-6",
      service_name: "Resume Creation",
      service_category: "Education Services",
      customer_name: "Rahul Sharma",
      mobile: "9811122233",
      email: "rahul@example.com",
      preferred_date: todayDate,
      requirements: "2-page fresher IT resume + 3 colour printouts.",
      document_path: "",
      document_name: "",
      status: "completed",
      admin_notes: "PDF & 3 printed copies ready at counter.",
      created_at: twoDaysAgo,
      updated_at: yesterday,
    },
    {
      id: "bkg-103",
      booking_code: "SKB-2026-1044",
      user_id: "user-cust-2",
      service_id: "srv-edu-1",
      service_name: "Online Exam Applications",
      service_category: "Education Services",
      customer_name: "Priya Verma",
      mobile: "9822233344",
      email: "priya@example.com",
      preferred_date: tomorrowDate,
      requirements: "SSC CGL online form + passport photo resize.",
      document_path: "",
      document_name: "",
      status: "pending",
      admin_notes: "",
      created_at: now,
      updated_at: now,
    },
    {
      id: "bkg-104",
      booking_code: "SKB-2026-1045",
      user_id: "user-cust-2",
      service_id: "srv-oth-1",
      service_name: "Train and Bus Ticket Booking",
      service_category: "Other Services",
      customer_name: "Priya Verma",
      mobile: "9822233344",
      email: "priya@example.com",
      preferred_date: yesterday.slice(0, 10),
      requirements: "Trip postponed by customer.",
      document_path: "",
      document_name: "",
      status: "cancelled",
      admin_notes: "Cancelled on customer request.",
      created_at: twoDaysAgo,
      updated_at: yesterday,
    },
  ];

  const booking_status: BookingStatusEntry[] = [
    {
      id: "st-1",
      booking_id: "bkg-101",
      status: "pending",
      note: "Booking request submitted online at S K B Net Zone.",
      updated_by: "user-cust-1",
      created_at: yesterday,
    },
    {
      id: "st-2",
      booking_id: "bkg-101",
      status: "in_progress",
      note: "Application verified; awaiting acknowledgement print.",
      updated_by: "user-admin-1",
      created_at: now,
    },
    {
      id: "st-3",
      booking_id: "bkg-102",
      status: "pending",
      note: "Booking request submitted online at S K B Net Zone.",
      updated_by: "user-cust-1",
      created_at: twoDaysAgo,
    },
    {
      id: "st-4",
      booking_id: "bkg-102",
      status: "completed",
      note: "PDF & 3 printed copies ready at counter.",
      updated_by: "user-admin-1",
      created_at: yesterday,
    },
    {
      id: "st-5",
      booking_id: "bkg-103",
      status: "pending",
      note: "Booking request submitted online at S K B Net Zone.",
      updated_by: "user-cust-2",
      created_at: now,
    },
    {
      id: "st-6",
      booking_id: "bkg-104",
      status: "pending",
      note: "Booking request submitted online at S K B Net Zone.",
      updated_by: "user-cust-2",
      created_at: twoDaysAgo,
    },
    {
      id: "st-7",
      booking_id: "bkg-104",
      status: "cancelled",
      note: "Cancelled on customer request.",
      updated_by: "user-admin-1",
      created_at: yesterday,
    },
  ];

  const contact_messages: ContactMessage[] = [
    {
      id: "msg-1",
      name: "Amit Kumar",
      mobile: "9899001122",
      email: "amit@example.com",
      subject: "Passport Photo & Lamination",
      message: "Do you provide urgent passport size photos within 10 minutes?",
      is_read: false,
      created_at: yesterday,
    },
    {
      id: "msg-2",
      name: "Neha Gupta",
      mobile: "9877665544",
      email: "",
      subject: "Scholarship Form Documents",
      message: "What documents should I bring for NSP scholarship renewal?",
      is_read: true,
      created_at: twoDaysAgo,
    },
  ];

  return {
    users,
    services: DEFAULT_SERVICES.map((s) => ({
      ...s,
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    })),
    bookings,
    booking_status,
    contact_messages,
  };
}

export function ensureLocalStorageDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function readDb(): LocalDatabase {
  ensureLocalStorageDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as LocalDatabase;
}

export function writeDb(db: LocalDatabase): void {
  ensureLocalStorageDirs();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function sanitizePublicUser(user: StoredUser): AppUser {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    mobile: user.mobile,
    address: user.address || "",
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}

export function generateBookingCode(existingCodes: Set<string>): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 20; i++) {
    const num = crypto.randomInt(1000, 9999);
    const code = `SKB-${year}-${num}`;
    if (!existingCodes.has(code)) return code;
  }
  return `SKB-${year}-${Date.now().toString().slice(-5)}`;
}
