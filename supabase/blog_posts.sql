-- ============================================================================
-- Lush Software Development — Blog Posts Table & SEO Seed Data
-- Run this in your Supabase SQL Editor to enable Admin-managed SEO Blogs.
-- ============================================================================

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  category text not null default 'Web Development',
  read_time text not null default '4 min read',
  meta_title text,
  meta_description text,
  keywords jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

drop policy if exists "Public can view published blog posts" on public.blog_posts;
create policy "Public can view published blog posts"
  on public.blog_posts for select
  using (is_published = true);

drop policy if exists "Authenticated admins can manage blog posts" on public.blog_posts;
create policy "Authenticated admins can manage blog posts"
  on public.blog_posts for all
  to authenticated
  using (true)
  with check (true);

insert into public.blog_posts (
  slug, title, excerpt, content, category, read_time, meta_title, meta_description, keywords, is_published
)
select * from (values
  (
    'website-development-cost-in-delhi-india',
    'Website Development Cost in Delhi & India (2026 Complete Guide)',
    'A transparent breakdown of static websites, business sites, e-commerce stores, and custom web platforms — what affects pricing and how to choose the right scope.',
    E'Choosing the right website package in New Delhi starts with matching your business goals to the right technical foundation.\n\n## 1. Starter & Business Websites\nIf you need a fast online presence to capture leads on WhatsApp and Google, a clean 2 to 5 page responsive website is ideal. At Lush Software Development, starter static websites begin at ₹5,999 and multi-page business websites at ₹9,999 with 24–48 hour delivery.\n\n## 2. E-Commerce Stores\nSelling online in India requires smooth mobile browsing, UPI/card checkout via Razorpay, shipping integration, and an easy-to-manage catalogue. Full e-commerce builds typically start around ₹21,999.\n\n## 3. Custom Web Platforms & Apps\nWhen your business needs role-based dashboards, booking engines, or custom workflows, tailored engineering ensures security, speed, and scalability without bloated templates.\n\n- Always verify mobile performance and Core Web Vitals\n- Ensure clean on-page SEO (canonical URLs, sitemap, schema markup)\n- Confirm direct WhatsApp and enquiry tracking from day one',
    'Web Development',
    '4 min read',
    'Website Development Cost in Delhi & India (2026 Guide) | Lush',
    'Transparent website development pricing in New Delhi — static websites, business sites, e-commerce stores & custom web apps.',
    '["Website Development Cost in Delhi", "Website Designing Company in Delhi", "Business Website Pricing India", "Custom Web Development Delhi"]'::jsonb,
    true
  ),
  (
    'ecommerce-website-with-razorpay-upi-india',
    'Building a High-Converting E-Commerce Store in India with UPI & Razorpay',
    'Why checkout speed, mobile-first product discovery, and native UPI integration decide whether Indian shoppers complete their order.',
    E'More than 75% of Indian e-commerce traffic arrives on mobile devices, where every extra second or confusing form step costs conversions.\n\n## Frictionless Product Discovery\nClean category navigation, instant search, and high-contrast product cards help visitors find what they want in two taps.\n\n## Native UPI & Razorpay Checkout\nIntegrating Razorpay with UPI intent, cards, and netbanking builds immediate buyer trust. Server-side order creation and signature verification also protect your business from tampered amounts.\n\n## Post-Purchase & WhatsApp Follow-Up\n- Automated order confirmation and WhatsApp updates\n- Clean admin dashboard to track payments and inventory\n- SEO-friendly product URLs for organic Google Shopping traffic',
    'E-Commerce',
    '4 min read',
    'E-Commerce Website Development with Razorpay & UPI | Lush Delhi',
    'How to build a fast, high-converting online store in India with UPI, Razorpay, mobile-first UX, and SEO.',
    '["E-commerce Website Development", "Online Store Development India", "Razorpay UPI Integration", "Ecommerce Developer New Delhi"]'::jsonb,
    true
  ),
  (
    'mobile-app-vs-custom-web-app-for-business',
    'Mobile App vs. Custom Web Platform: What Should Your Business Build First?',
    'A practical framework for founders and teams in Delhi NCR deciding between Android/iOS apps and responsive custom web software.',
    E'Founders often ask whether to launch a native mobile app or a custom web platform first. The answer depends on how frequently users return and what workflows they perform.\n\n## When a Custom Web Platform Wins\n- Customers discover you via Google Search or ads\n- Your team needs internal admin dashboards, CRM, or booking management\n- You want zero app-store friction and instant updates\n\n## When a Mobile App Wins\n- Daily repeat usage, push notifications, or offline workflows\n- Delivery tracking, loyalty programmes, or on-device camera/GPS features\n\nAt Lush Software Development in Greater Kailash-1, New Delhi, we architect both web platforms and cross-platform Android/iOS apps on shared, reliable APIs so you can scale smoothly.',
    'Mobile & Strategy',
    '5 min read',
    'Mobile App vs Custom Web App for Business | Lush Software Development',
    'Should you build a mobile app or a custom web platform first? Practical advice from Lush Software Development, New Delhi.',
    '["Mobile App Development Company Delhi", "Custom Web Solutions India", "Android iOS App Development", "Software Company Greater Kailash"]'::jsonb,
    true
  )
) as v(slug, title, excerpt, content, category, read_time, meta_title, meta_description, keywords, is_published)
where not exists (select 1 from public.blog_posts limit 1);
