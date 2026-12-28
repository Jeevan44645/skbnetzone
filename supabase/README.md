# S K B Net Zone — Supabase Setup Guide

This project is connected to Supabase project **`skb-net-zone`** (`vauixdrtprfoskwghnri`, region `ap-south-1`).

## What Is Configured

1. **Database & RLS (`supabase/schema.sql`)**:
   - `public.users`, `public.services`, `public.bookings`, `public.booking_status`, `public.contact_messages`
   - Row Level Security (RLS) enabled on every `public` table with explicit `TO anon` / `TO authenticated` roles
   - Internal `SECURITY DEFINER` helpers (`private.is_admin()`, `private.handle_new_auth_user()`, `private.log_initial_booking_status()`) placed in the unexposed `private` schema
   - Private `booking-documents` Storage bucket with owner/admin access policies
2. **Next.js SSR Auth & Protected Routes (`@supabase/ssr`)**:
   - Browser client: `src/lib/supabase/client.ts`
   - Server client: `src/lib/supabase/server.ts`
   - Session refresh & route guard Proxy: `src/proxy.ts` + `src/lib/supabase/proxy.ts`
   - Server-side route layouts:
     - `src/app/dashboard/layout.tsx` (requires authenticated user via `supabase.auth.getUser()`)
     - `src/app/admin/layout.tsx` (requires authenticated user with `role = 'admin'`)
   - Auth endpoints:
     - `/auth/confirm` (`verifyOtp` for `token_hash` email templates)
     - `/auth/callback` (`exchangeCodeForSession` for PKCE redirects)
     - `/auth/signout` (`POST` server sign-out)
     - `/auth/error` (invalid/expired link page)

## Optional Supabase Dashboard Auth Email Template (SSR `token_hash`)
In **Authentication → Email Templates → Confirm signup**, you may set the link to:
```
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
```

## Promoting an Admin User
Register an account on `/register`, then run in **Supabase SQL Editor**:
```sql
update public.users set role = 'admin' where email = 'admin@skbnetzone.com';
```

> Never expose `SUPABASE_SERVICE_ROLE_KEY` or `sb_secret_...` in frontend code or `NEXT_PUBLIC_` variables.
