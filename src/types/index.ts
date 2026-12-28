export type UserRole = "customer" | "admin";

export type ServiceCategory =
  | "Government Services"
  | "Education Services"
  | "Digital Services"
  | "Other Services";

export type BookingStatusValue =
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface AppUser {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  address?: string;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  category: ServiceCategory;
  description: string;
  icon: string;
  estimated_time: string;
  price_label: string;
  popular: boolean;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface BookingStatusEntry {
  id: string;
  booking_id: string;
  status: BookingStatusValue;
  note: string;
  updated_by?: string | null;
  created_at: string;
}

export interface BookingRecord {
  id: string;
  booking_code: string;
  user_id?: string | null;
  service_id?: string | null;
  service_name: string;
  service_category: ServiceCategory | string;
  customer_name: string;
  mobile: string;
  email?: string;
  preferred_date: string;
  requirements?: string;
  document_path?: string;
  document_name?: string;
  status: BookingStatusValue;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  history?: BookingStatusEntry[];
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminStats {
  totalCustomers: number;
  totalBookings: number;
  pendingApplications: number;
  completedApplications: number;
  cancelledBookings: number;
  unreadMessages: number;
}
