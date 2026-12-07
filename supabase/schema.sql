-- ============================================================================
-- Lush Software Development — Supabase Schema & Seed Data
-- Run this in your Supabase SQL Editor to set up tables, RLS, and seed data.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Services Table
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  title text not null,
  description text not null,
  icon_key text not null default 'globe',
  form_value text not null,
  discipline text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Pricing Plans Table
-- ----------------------------------------------------------------------------
create table if not exists public.pricing_plans (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  name text not null,
  price_amount integer, -- Price in INR (e.g. 9999). NULL for custom "Let's Talk" plans.
  price_display text not null, -- Display text (e.g. "₹9,999" or "Let's Talk")
  price_note text not null default 'Starting price',
  features jsonb not null default '[]'::jsonb,
  cta text not null default 'Get Started',
  form_value text not null,
  featured boolean not null default false,
  tag text,
  allow_pay boolean not null default true,
  allow_without_pay boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Enquiries & Payments Table
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  service text not null,
  plan_id uuid references public.pricing_plans(id) on delete set null,
  plan_name text,
  message text not null,
  payment_mode text not null check (payment_mode in ('pay', 'without_pay')),
  payment_status text not null default 'not_required' check (payment_status in ('not_required', 'pending', 'paid', 'failed')),
  amount_inr integer, -- Always populated on the server from pricing_plans.price_amount
  razorpay_order_id text,
  razorpay_payment_id text,
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'closed')),
  whatsapp_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.services enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.enquiries enable row level security;

-- Public read access for active services and pricing plans
drop policy if exists "Public can view active services" on public.services;
create policy "Public can view active services"
  on public.services for select
  using (is_active = true);

drop policy if exists "Public can view active pricing plans" on public.pricing_plans;
create policy "Public can view active pricing plans"
  on public.pricing_plans for select
  using (is_active = true);

-- Authenticated admin full access
drop policy if exists "Authenticated admins can manage services" on public.services;
create policy "Authenticated admins can manage services"
  on public.services for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admins can manage pricing plans" on public.pricing_plans;
create policy "Authenticated admins can manage pricing plans"
  on public.pricing_plans for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admins can manage enquiries" on public.enquiries;
create policy "Authenticated admins can manage enquiries"
  on public.enquiries for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 5. Seed Initial Services (matches existing site content)
-- ----------------------------------------------------------------------------
insert into public.services (number, title, description, icon_key, form_value, discipline, sort_order, is_active)
select * from (values
  (
    '01',
    'Website Development',
    'Professional websites with beautiful design, responsive layouts and performance-focused development.',
    'globe',
    'Website Development',
    'Editorial · Corporate · Portfolio',
    1,
    true
  ),
  (
    '02',
    'E-commerce Development',
    'Modern online stores designed for seamless shopping, secure payments and business growth.',
    'shopping-bag',
    'E-commerce Development',
    'Storefront · Payments · Catalogue',
    2,
    true
  ),
  (
    '03',
    'Custom Web Solutions',
    'Custom dashboards, booking systems, business platforms and tailored digital solutions.',
    'layout-dashboard',
    'Custom Web Solutions',
    'Platforms · Dashboards · APIs',
    3,
    true
  ),
  (
    '04',
    'Mobile App Development',
    'Modern Android, iOS and cross-platform applications designed around user experience.',
    'smartphone',
    'Mobile App Development',
    'iOS · Android · Cross-platform',
    4,
    true
  )
) as v(number, title, description, icon_key, form_value, discipline, sort_order, is_active)
where not exists (select 1 from public.services limit 1);

-- ----------------------------------------------------------------------------
-- 6. Seed Initial Pricing Plans (matches existing site content)
-- ----------------------------------------------------------------------------
insert into public.pricing_plans (
  number, name, price_amount, price_display, price_note, features, cta, form_value, featured, tag, allow_pay, allow_without_pay, sort_order, is_active
)
select * from (values
  (
    '01',
    'Budget-friendly Website',
    9999,
    '₹9,999',
    'Starting price',
    '["Up to 5 custom pages.","Mobile-first responsive design.","Direct WhatsApp and enquiry form integration.","Basic on-page SEO and speed optimization.","2 rounds of design revisions.","Delivery in 48 hours."]'::jsonb,
    'Discuss Your Budget',
    'Website Development',
    false,
    null,
    true,
    true,
    1,
    true
  ),
  (
    '02',
    'E-commerce Website',
    21999,
    '₹21,999',
    'Starting price',
    '["Up to 15 pages + product catalogue setup.","Payment gateway (UPI, Cards, NetBanking) and shipping setup.","Mobile-optimized cart and fast checkout.","3 rounds of revisions.","Delivery in 4–6 days."]'::jsonb,
    'Get a Website Quote',
    'E-commerce Development',
    true,
    'End-to-end commerce',
    true,
    true,
    2,
    true
  ),
  (
    '03',
    'Custom Solution',
    null::integer,
    'Let''s Talk',
    'Scoped to your needs',
    '["Custom scope and page architecture.","Custom features, dashboards and API integrations.","Performance and security optimization.","Dedicated milestone reviews.","Delivery in 7–14 days."]'::jsonb,
    'Discuss Your Project',
    'Custom Web Solutions',
    false,
    null,
    false,
    true,
    3,
    true
  ),
  (
    '04',
    'App Development',
    69999,
    '₹69,999',
    'Starting price',
    '["End-to-end UI/UX design and app architecture.","Android / iOS / Cross-platform build.","Admin panel and backend API integration.","Milestone-based testing and revisions.","Delivery in 2–4 weeks."]'::jsonb,
    'Discuss App Development',
    'Mobile App Development',
    false,
    null,
    true,
    true,
    4,
    true
  )
) as v(number, name, price_amount, price_display, price_note, features, cta, form_value, featured, tag, allow_pay, allow_without_pay, sort_order, is_active)
where not exists (select 1 from public.pricing_plans limit 1);
