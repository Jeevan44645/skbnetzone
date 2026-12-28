import React from "react";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { BookingStatusValue } from "@/types";

const STATUS_META: Record<
  BookingStatusValue,
  {
    label: string;
    classes: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  pending: {
    label: "Pending",
    classes:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
    Icon: Clock,
  },
  in_progress: {
    label: "In Progress",
    classes:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-sky-300 dark:border-blue-800/60",
    Icon: Loader2,
  },
  completed: {
    label: "Completed",
    classes:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
    Icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    classes:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: BookingStatusValue }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.classes}`}
    >
      <Icon
        className={`h-3.5 w-3.5 ${status === "in_progress" ? "animate-spin" : ""}`}
      />
      {meta.label}
    </span>
  );
}
