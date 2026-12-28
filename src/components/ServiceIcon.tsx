import React from "react";
import {
  Award,
  BadgePercent,
  Banknote,
  BookOpenCheck,
  Camera,
  ClipboardCheck,
  CreditCard,
  FileCog,
  FileText,
  FileUser,
  Fingerprint,
  GraduationCap,
  Keyboard,
  Landmark,
  Layers,
  Palette,
  Plane,
  Printer,
  Receipt,
  ScanLine,
  School,
  Ticket,
  TrainFront,
  Vote,
} from "lucide-react";

const ICON_MAP = {
  CreditCard,
  Fingerprint,
  Vote,
  BookOpenCheck,
  Award,
  Landmark,
  GraduationCap,
  School,
  BadgePercent,
  ClipboardCheck,
  Ticket,
  FileUser,
  Printer,
  ScanLine,
  Palette,
  Layers,
  Camera,
  Keyboard,
  FileCog,
  TrainFront,
  Plane,
  Receipt,
  Banknote,
  FileText,
};

export type ServiceIconName = keyof typeof ICON_MAP;

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as ServiceIconName] || FileText;
  return <Icon className={className} />;
}
