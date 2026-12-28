-- ============================================================================
-- S K B Net Zone - Hardened Supabase Schema, RLS Policies & Storage Setup
-- ============================================================================
-- Security guarantees:
--   1. Row Level Security (RLS) enabled on all exposed public tables.
--   2. Explicit TO anon / TO authenticated clauses on every RLS policy.
--   3. Internal SECURITY DEFINER helpers live in private (unexposed) schema.
--   4. Explicit GRANT statements for Data API access.
--   5. No user_metadata claims used for authorization decisions.
--   6. No Aadhaar numbers, passwords, or OTPs stored in application tables.
-- ============================================================================

create extension if not exists "pgcrypto";

create schema if not exists private;
revoke all on schema private from public;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE (linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  mobile text not null,
  address text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Internal security definer helper in private schema (not exposed on Data API)
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.users
      where id = (select auth.uid())
        and role = 'admin'
    );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated, anon;

-- Automatically keep updated_at fresh
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function private.touch_updated_at();

-- Auto-create customer profile when a new Supabase Auth user signs up
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, full_name, email, mobile, address, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Customer'), '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'mobile', ''),
    coalesce(new.raw_user_meta_data ->> 'address', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

alter table public.users enable row level security;

drop policy if exists "Users can view own profile or admin can view all" on public.users;
create policy "Users can view own profile or admin can view all"
  on public.users for select
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "Users can insert own customer profile" on public.users;
create policy "Users can insert own customer profile"
  on public.users for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'customer');

drop policy if exists "Users can update own profile without escalating role" on public.users;
create policy "Users can update own profile without escalating role"
  on public.users for update
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check (
    ((select auth.uid()) = id and role = 'customer')
    or (select private.is_admin())
  );

-- ----------------------------------------------------------------------------
-- 2. SERVICES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (
    category in (
      'Government Services',
      'Education Services',
      'Digital Services',
      'Other Services'
    )
  ),
  description text not null,
  icon text not null default 'FileText',
  estimated_time text not null default '15-30 mins',
  price_label text not null default 'Standard Fee',
  popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
  before update on public.services
  for each row execute function private.touch_updated_at();

alter table public.services enable row level security;

drop policy if exists "Public can view active services" on public.services;
create policy "Public can view active services"
  on public.services for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists "Only admin can insert services" on public.services;
create policy "Only admin can insert services"
  on public.services for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Only admin can update services" on public.services;
create policy "Only admin can update services"
  on public.services for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Only admin can delete services" on public.services;
create policy "Only admin can delete services"
  on public.services for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 3. BOOKINGS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  user_id uuid references public.users(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  service_category text not null,
  customer_name text not null,
  mobile text not null,
  email text default '',
  preferred_date date not null,
  requirements text default '',
  document_path text default '',
  document_name text default '',
  status text not null default 'pending' check (
    status in ('pending', 'in_progress', 'completed', 'cancelled')
  ),
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_user_id on public.bookings(user_id);
create index if not exists idx_bookings_code on public.bookings(booking_code);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_service_id on public.bookings(service_id);

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function private.touch_updated_at();

alter table public.bookings enable row level security;

drop policy if exists "Anyone can create a booking for themselves or as guest" on public.bookings;
create policy "Anyone can create a booking for themselves or as guest"
  on public.bookings for insert
  to anon, authenticated
  with check (
    char_length(trim(customer_name)) >= 2
    and char_length(trim(mobile)) >= 10
    and (user_id is null or user_id = (select auth.uid()))
  );

drop policy if exists "Customers can view own bookings or admin views all" on public.bookings;
create policy "Customers can view own bookings or admin views all"
  on public.bookings for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "Only admin can update bookings" on public.bookings;
create policy "Only admin can update bookings"
  on public.bookings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Only admin can delete bookings" on public.bookings;
create policy "Only admin can delete bookings"
  on public.bookings for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 4. BOOKING_STATUS TABLE (Audit timeline of status updates)
-- ----------------------------------------------------------------------------
create table if not exists public.booking_status (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  status text not null check (
    status in ('pending', 'in_progress', 'completed', 'cancelled')
  ),
  note text not null default '',
  updated_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_booking_status_booking_id on public.booking_status(booking_id);
create index if not exists idx_booking_status_updated_by on public.booking_status(updated_by);

-- Automatically insert initial status entry when a booking is created
create or replace function private.log_initial_booking_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.booking_status (booking_id, status, note, updated_by)
  values (
    new.id,
    new.status,
    'Booking request submitted online at S K B Net Zone.',
    new.user_id
  );
  return new;
end;
$$;

drop trigger if exists trg_booking_initial_status on public.bookings;
create trigger trg_booking_initial_status
  after insert on public.bookings
  for each row execute function private.log_initial_booking_status();

alter table public.booking_status enable row level security;

drop policy if exists "Users view status of own bookings or admin views all" on public.booking_status;
create policy "Users view status of own bookings or admin views all"
  on public.booking_status for select
  to authenticated
  using (
    (select private.is_admin())
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "Only admin can insert manual booking status entries" on public.booking_status;
create policy "Only admin can insert manual booking status entries"
  on public.booking_status for insert
  to authenticated
  with check ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 5. CONTACT_MESSAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text not null,
  email text default '',
  subject text default 'General Enquiry',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) >= 2
    and char_length(trim(mobile)) >= 10
    and char_length(trim(message)) >= 5
  );

drop policy if exists "Only admin can view contact messages" on public.contact_messages;
create policy "Only admin can view contact messages"
  on public.contact_messages for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Only admin can update contact messages" on public.contact_messages;
create policy "Only admin can update contact messages"
  on public.contact_messages for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Only admin can delete contact messages" on public.contact_messages;
create policy "Only admin can delete contact messages"
  on public.contact_messages for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 6. SAFE PUBLIC TRACKING RPC (Booking ID + 10-digit Mobile verification)
-- ----------------------------------------------------------------------------
create or replace function public.track_booking_status(
  p_booking_code text,
  p_mobile text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
  v_history jsonb;
  v_clean_mobile text;
begin
  v_clean_mobile := right(regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g'), 10);

  if char_length(trim(coalesce(p_booking_code, ''))) < 4 or char_length(v_clean_mobile) <> 10 then
    return null;
  end if;

  select *
  into v_booking
  from public.bookings
  where upper(booking_code) = upper(trim(coalesce(p_booking_code, '')))
    and right(regexp_replace(mobile, '\D', '', 'g'), 10) = v_clean_mobile
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', bs.id,
        'status', bs.status,
        'note', bs.note,
        'created_at', bs.created_at
      )
      order by bs.created_at asc
    ),
    '[]'::jsonb
  )
  into v_history
  from public.booking_status bs
  where bs.booking_id = v_booking.id;

  return jsonb_build_object(
    'id', v_booking.id,
    'booking_code', v_booking.booking_code,
    'service_name', v_booking.service_name,
    'service_category', v_booking.service_category,
    'customer_name', v_booking.customer_name,
    'preferred_date', v_booking.preferred_date,
    'status', v_booking.status,
    'admin_notes', v_booking.admin_notes,
    'document_name', v_booking.document_name,
    'created_at', v_booking.created_at,
    'updated_at', v_booking.updated_at,
    'history', v_history
  );
end;
$$;

revoke all on function public.track_booking_status(text, text) from public;
grant execute on function public.track_booking_status(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. EXPLICIT DATA API GRANTS
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.users to authenticated;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, update, delete on public.bookings to authenticated;
grant select, insert on public.booking_status to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- ----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKET & POLICIES (Document Uploads)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'booking-documents',
  'booking-documents',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Authenticated or guest upload into booking-documents" on storage.objects;
create policy "Authenticated or guest upload into booking-documents"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'booking-documents'
    and (storage.foldername(name))[1] = 'bookings'
    and (
      ((select auth.uid()) is null and (storage.foldername(name))[2] = 'guest')
      or ((select auth.uid()) is not null and (storage.foldername(name))[2] = (select auth.uid())::text)
    )
  );

drop policy if exists "Admin or owner can read booking documents" on storage.objects;
create policy "Admin or owner can read booking documents"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'booking-documents'
    and (
      (select private.is_admin())
      or (storage.foldername(name))[2] = (select auth.uid())::text
    )
  );

drop policy if exists "Admin can delete booking documents" on storage.objects;
create policy "Admin can delete booking documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'booking-documents' and (select private.is_admin()));
