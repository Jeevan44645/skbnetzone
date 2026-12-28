"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  FileDown,
  History,
  Layers,
  Loader2,
  Mail,
  MessageSquare,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  AppUser,
  BookingRecord,
  BookingStatusValue,
  ContactMessage,
  ServiceCategory,
  ServiceItem,
} from "@/types";
import {
  createService,
  deleteService,
  fetchBookings,
  fetchContactMessages,
  fetchCustomers,
  fetchServices,
  getDocumentDownloadUrl,
  markMessageRead,
  updateBookingStatus,
  updateCustomer,
  updateService,
} from "@/lib/data-client";
import { useAuth, useToast } from "@/components/Providers";
import { StatusBadge } from "@/components/StatusBadge";
import { ServiceIcon } from "@/components/ServiceIcon";

type AdminTab = "bookings" | "services" | "customers" | "messages";

const CATEGORIES: ServiceCategory[] = [
  "Government Services",
  "Education Services",
  "Digital Services",
  "Other Services",
];

const ICONS = [
  "FileText",
  "CreditCard",
  "Fingerprint",
  "Vote",
  "BookOpenCheck",
  "Award",
  "Landmark",
  "GraduationCap",
  "School",
  "BadgePercent",
  "ClipboardCheck",
  "Ticket",
  "FileUser",
  "Printer",
  "ScanLine",
  "Palette",
  "Layers",
  "Camera",
  "Keyboard",
  "FileCog",
  "TrainFront",
  "Plane",
  "Receipt",
  "Banknote",
];

export default function AdminDashboardPage() {
  const { user, authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>("bookings");
  const [loading, setLoading] = useState(true);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [customers, setCustomers] = useState<AppUser[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterService, setFilterService] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | BookingStatusValue>(
    "all"
  );

  // Selected booking modal
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(
    null
  );
  const [statusDraft, setStatusDraft] = useState<BookingStatusValue>("pending");
  const [noteDraft, setNoteDraft] = useState("");
  const [updatingBooking, setUpdatingBooking] = useState(false);

  // Service modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null
  );
  const [srvForm, setSrvForm] = useState({
    name: "",
    category: "Government Services" as ServiceCategory,
    description: "",
    icon: "FileText",
    estimated_time: "15-30 mins",
    price_label: "Starts ₹50",
    popular: false,
    is_active: true,
  });
  const [savingService, setSavingService] = useState(false);

  // Customer edit modal
  const [editingCustomer, setEditingCustomer] = useState<AppUser | null>(null);
  const [custForm, setCustForm] = useState({
    full_name: "",
    mobile: "",
    address: "",
  });
  const [savingCustomer, setSavingCustomer] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") return;
    let active = true;
    Promise.all([
      fetchBookings(),
      fetchServices(true),
      fetchCustomers(),
      fetchContactMessages(),
    ])
      .then(([bList, sList, cList, mList]) => {
        if (!active) return;
        setBookings(bList);
        setServices(sList);
        setCustomers(cList);
        setMessages(mList);
      })
      .catch((err) => {
        if (!active) return;
        showToast(
          "error",
          "Dashboard Load Error",
          err instanceof Error ? err.message : "Could not load admin data."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, showToast]);

  const stats = useMemo(() => {
    return {
      totalCustomers: customers.length,
      totalBookings: bookings.length,
      pendingApplications: bookings.filter(
        (b) => b.status === "pending" || b.status === "in_progress"
      ).length,
      completedApplications: bookings.filter((b) => b.status === "completed")
        .length,
      cancelledBookings: bookings.filter((b) => b.status === "cancelled")
        .length,
      unreadMessages: messages.filter((m) => !m.is_read).length,
    };
  }, [customers, bookings, messages]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchSearch =
        !q ||
        b.customer_name.toLowerCase().includes(q) ||
        b.mobile.toLowerCase().includes(q) ||
        b.booking_code.toLowerCase().includes(q);
      const matchService =
        filterService === "all" || b.service_name === filterService;
      const matchStatus =
        filterStatus === "all" || b.status === filterStatus;
      return matchSearch && matchService && matchStatus;
    });
  }, [bookings, searchQuery, filterService, filterStatus]);

  const openBookingModal = (b: BookingRecord) => {
    setActiveBooking(b);
    setStatusDraft(b.status);
    setNoteDraft(b.admin_notes || "");
  };

  const handleUpdateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;
    try {
      setUpdatingBooking(true);
      const updated = await updateBookingStatus(
        activeBooking.id,
        statusDraft,
        noteDraft
      );
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      setActiveBooking(updated);
      showToast(
        "success",
        "Booking Updated",
        `${updated.booking_code} marked as ${updated.status.replace("_", " ")}.`
      );
    } catch (err) {
      showToast(
        "error",
        "Update Failed",
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setUpdatingBooking(false);
    }
  };

  const openAddService = () => {
    setEditingService(null);
    setSrvForm({
      name: "",
      category: "Government Services",
      description: "",
      icon: "FileText",
      estimated_time: "15-30 mins",
      price_label: "Starts ₹50",
      popular: false,
      is_active: true,
    });
    setServiceModalOpen(true);
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingService(srv);
    setSrvForm({
      name: srv.name,
      category: srv.category,
      description: srv.description,
      icon: srv.icon,
      estimated_time: srv.estimated_time,
      price_label: srv.price_label,
      popular: srv.popular,
      is_active: srv.is_active,
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingService(true);
      if (editingService) {
        const updated = await updateService({
          id: editingService.id,
          ...srvForm,
        });
        setServices((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
        showToast("success", "Service Updated", updated.name);
      } else {
        const created = await createService(srvForm);
        setServices((prev) => [...prev, created]);
        showToast("success", "Service Added", created.name);
      }
      setServiceModalOpen(false);
    } catch (err) {
      showToast(
        "error",
        "Save Failed",
        err instanceof Error ? err.message : "Could not save service."
      );
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (srv: ServiceItem) => {
    if (!confirm(`Delete "${srv.name}"? This cannot be undone.`)) return;
    try {
      await deleteService(srv.id);
      setServices((prev) => prev.filter((s) => s.id !== srv.id));
      showToast("info", "Service Deleted", srv.name);
    } catch (err) {
      showToast(
        "error",
        "Delete Failed",
        err instanceof Error ? err.message : "Could not delete service."
      );
    }
  };

  const openEditCustomer = (c: AppUser) => {
    setEditingCustomer(c);
    setCustForm({
      full_name: c.full_name,
      mobile: c.mobile,
      address: c.address || "",
    });
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    try {
      setSavingCustomer(true);
      const updated = await updateCustomer({
        id: editingCustomer.id,
        ...custForm,
      });
      setCustomers((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      setEditingCustomer(null);
      showToast("success", "Customer Updated", updated.full_name);
    } catch (err) {
      showToast(
        "error",
        "Update Failed",
        err instanceof Error ? err.message : "Could not update customer."
      );
    } finally {
      setSavingCustomer(false);
    }
  };

  const handleToggleMessageRead = async (m: ContactMessage) => {
    try {
      const updated = await markMessageRead(m.id, !m.is_read);
      setMessages((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      showToast(
        "error",
        "Update Failed",
        err instanceof Error ? err.message : "Could not update message."
      );
    }
  };

  const handleOpenDocument = async (path: string) => {
    try {
      const url = await getDocumentDownloadUrl(path);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      showToast(
        "error",
        "Document Error",
        err instanceof Error ? err.message : "Could not open file."
      );
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0A1628] dark:text-white">
          Admin Access Only
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {user
            ? "Your account has customer permissions. Sign in with an administrator account to access this console."
            : "Please sign in with your administrator credentials."}
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-blue-600 text-white px-5 py-2.5 text-sm font-bold"
          >
            Go to Login
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0A1628] via-[#0f2347] to-blue-900 p-6 sm:p-8 text-white shadow-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 px-3 py-1 text-xs font-bold text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            S K B Net Zone • Admin Console
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">
            Operations & Service Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Manage customer bookings, application statuses, service catalog, and
            enquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddService}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 text-sm font-bold shadow-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add New Service
        </button>
      </div>

      {/* 5 Required Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Total Customers</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0A1628] dark:text-white">
            {stats.totalCustomers}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Total Bookings</span>
            <CalendarCheck className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0A1628] dark:text-white">
            {stats.totalBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">
              Pending Apps
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">
            {stats.pendingApplications}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {stats.completedApplications}
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Cancelled</span>
            <XCircle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-600 dark:text-rose-400">
            {stats.cancelledBookings}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            {
              key: "bookings",
              label: `Bookings (${bookings.length})`,
              Icon: CalendarCheck,
            },
            {
              key: "services",
              label: `Services (${services.length})`,
              Icon: Layers,
            },
            {
              key: "customers",
              label: `Customers (${customers.length})`,
              Icon: Users,
            },
            {
              key: "messages",
              label: `Messages (${messages.length}${
                stats.unreadMessages > 0 ? ` • ${stats.unreadMessages} new` : ""
              })`,
              Icon: MessageSquare,
            },
          ] as const
        ).map((item) => {
          const Icon = item.Icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors ${
                active
                  ? "border-blue-600 text-blue-600 dark:text-sky-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : tab === "bookings" ? (
        /* BOOKINGS TAB */
        <div className="space-y-5">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-4 shadow-sm">
            <div className="md:col-span-5 relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by customer name, mobile, or Booking ID..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                aria-label="Filter by service"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                <option value="all">All Services</option>
                {services.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(
                    e.target.value as "all" | BookingStatusValue
                  )
                }
                aria-label="Filter by status"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-[#091426] text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3.5 font-bold">Booking ID</th>
                  <th className="px-4 py-3.5 font-bold">Customer</th>
                  <th className="px-4 py-3.5 font-bold">Service</th>
                  <th className="px-4 py-3.5 font-bold">Preferred Date</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No bookings match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr
                      key={b.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-4 py-3.5 font-bold text-blue-600 dark:text-sky-400 whitespace-nowrap">
                        {b.booking_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#0A1628] dark:text-white">
                          {b.customer_name}
                        </p>
                        <p className="text-xs text-slate-500">{b.mobile}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0A1628] dark:text-slate-200">
                          {b.service_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {b.service_category}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-slate-600 dark:text-slate-300">
                        {b.preferred_date}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openBookingModal(b)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-sky-300 px-3 py-1.5 text-xs font-bold transition-colors"
                        >
                          Manage / History
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "services" ? (
        /* SERVICES CRUD TAB */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400">
                      <ServiceIcon name={srv.icon} className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        srv.is_active
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                      }`}
                    >
                      {srv.is_active ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0A1628] dark:text-white">
                    {srv.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 dark:text-sky-400">
                    {srv.category} • {srv.price_label}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditService(srv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-blue-500"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(srv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/60 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "customers" ? (
        /* CUSTOMERS TAB */
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-[#091426] text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3.5 font-bold">Customer Name</th>
                <th className="px-4 py-3.5 font-bold">Mobile</th>
                <th className="px-4 py-3.5 font-bold">Email</th>
                <th className="px-4 py-3.5 font-bold">Address</th>
                <th className="px-4 py-3.5 font-bold">Bookings</th>
                <th className="px-4 py-3.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customers.map((c) => {
                const count = bookings.filter((b) => b.user_id === c.id).length;
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3.5 font-semibold text-[#0A1628] dark:text-white">
                      {c.full_name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {c.mobile}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {c.email}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {c.address || "—"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-blue-600 dark:text-sky-400">
                      {count}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditCustomer(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-blue-500"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* MESSAGES TAB */
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
              No contact enquiries yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl border p-5 shadow-sm transition-colors ${
                  m.is_read
                    ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31]"
                    : "border-blue-300 dark:border-blue-700 bg-blue-50/40 dark:bg-blue-950/30"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#0A1628] dark:text-white">
                        {m.name}
                      </h3>
                      {!m.is_read && (
                        <span className="rounded-full bg-blue-600 text-white px-2 py-0.5 text-[10px] font-bold">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-3 mt-0.5">
                      <span>Mobile: {m.mobile}</span>
                      {m.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {m.email}
                        </span>
                      )}
                      <span>{new Date(m.created_at).toLocaleString()}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleMessageRead(m)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold hover:border-blue-500"
                  >
                    {m.is_read ? "Mark Unread" : "Mark as Read"}
                  </button>
                </div>

                {m.subject && (
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-sky-300">
                    {m.subject}
                  </p>
                )}
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                  {m.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* BOOKING DETAIL & STATUS UPDATE MODAL */}
      {activeBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 shadow-2xl space-y-5 animate-fade-up">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-extrabold text-blue-600 dark:text-sky-400">
                  {activeBooking.booking_code}
                </span>
                <h2 className="text-xl font-extrabold text-[#0A1628] dark:text-white">
                  {activeBooking.service_name}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeBooking.customer_name} • {activeBooking.mobile}
                  {activeBooking.email ? ` • ${activeBooking.email}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3">
                <span className="text-slate-400">Preferred Date</span>
                <p className="font-bold text-sm mt-0.5">
                  {activeBooking.preferred_date}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3">
                <span className="text-slate-400">Current Status</span>
                <div className="mt-1">
                  <StatusBadge status={activeBooking.status} />
                </div>
              </div>
            </div>

            {activeBooking.requirements && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#091426] p-3.5 text-sm">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Customer Notes
                </p>
                <p className="mt-1">{activeBooking.requirements}</p>
              </div>
            )}

            {activeBooking.document_path && (
              <button
                type="button"
                onClick={() =>
                  handleOpenDocument(activeBooking.document_path!)
                }
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-2 text-xs font-bold text-blue-700 dark:text-sky-300"
              >
                <FileDown className="h-4 w-4" />
                Download Uploaded Document ({activeBooking.document_name})
              </button>
            )}

            <form
              onSubmit={handleUpdateBooking}
              className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-[#0A1628] dark:text-white">
                Update Application Status
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={statusDraft}
                  onChange={(e) =>
                    setStatusDraft(e.target.value as BookingStatusValue)
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091426] px-3.5 py-2.5 text-sm font-semibold"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Optional counter note for customer..."
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091426] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={updatingBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-bold"
              >
                {updatingBooking && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Save Status Update
              </button>
            </form>

            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold mb-3">
                <History className="h-4 w-4 text-blue-600" />
                Booking History
              </h3>
              <ol className="space-y-3 border-l-2 border-blue-200 dark:border-blue-800 ml-2 pl-4">
                {(activeBooking.history || []).map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-600" />
                    <div className="flex items-center gap-2">
                      <StatusBadge status={h.status} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(h.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {h.note}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT SERVICE MODAL */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 shadow-2xl space-y-4 animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
                {editingService ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={srvForm.name}
                onChange={(e) =>
                  setSrvForm((f) => ({ ...f, name: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Category
                </label>
                <select
                  value={srvForm.category}
                  onChange={(e) =>
                    setSrvForm((f) => ({
                      ...f,
                      category: e.target.value as ServiceCategory,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3 py-2 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Icon
                </label>
                <select
                  value={srvForm.icon}
                  onChange={(e) =>
                    setSrvForm((f) => ({ ...f, icon: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3 py-2 text-sm"
                >
                  {ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Estimated Time
                </label>
                <input
                  type="text"
                  value={srvForm.estimated_time}
                  onChange={(e) =>
                    setSrvForm((f) => ({
                      ...f,
                      estimated_time: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Price Label
                </label>
                <input
                  type="text"
                  value={srvForm.price_label}
                  onChange={(e) =>
                    setSrvForm((f) => ({ ...f, price_label: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={srvForm.description}
                onChange={(e) =>
                  setSrvForm((f) => ({ ...f, description: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={srvForm.popular}
                  onChange={(e) =>
                    setSrvForm((f) => ({ ...f, popular: e.target.checked }))
                  }
                />
                <span>Popular Service</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={srvForm.is_active}
                  onChange={(e) =>
                    setSrvForm((f) => ({ ...f, is_active: e.target.checked }))
                  }
                />
                <span>Visible to Customers</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingService}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-5 py-2 text-sm font-bold"
              >
                {savingService && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingService ? "Save Changes" : "Create Service"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT CUSTOMER MODAL */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveCustomer}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b31] p-6 shadow-2xl space-y-4 animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
                Edit Customer Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={custForm.full_name}
                onChange={(e) =>
                  setCustForm((f) => ({ ...f, full_name: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={custForm.mobile}
                onChange={(e) =>
                  setCustForm((f) => ({ ...f, mobile: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Address
              </label>
              <input
                type="text"
                value={custForm.address}
                onChange={(e) =>
                  setCustForm((f) => ({ ...f, address: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091426] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCustomer}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-5 py-2 text-sm font-bold"
              >
                {savingCustomer && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
