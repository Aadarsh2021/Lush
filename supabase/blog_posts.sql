-- ============================================================================
-- Lush Software Development — Blog Posts Table & SEO Seed Data
-- Run this in your Supabase SQL Editor to create or upgrade the 3 SEO articles.
-- ============================================================================

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  image_url text,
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

alter table public.blog_posts add column if not exists image_url text;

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
  slug, title, excerpt, content, image_url, category, read_time, meta_title, meta_description, keywords, is_published
)
values
  (
    'website-development-cost-in-delhi-india',
    'Website Development Cost in Delhi & India (2026 Complete Pricing Guide)',
    'A complete 2026 breakdown of website development cost in New Delhi & India — static websites (₹5,999), business sites (₹9,999), e-commerce stores (₹21,999), and custom web apps.',
    E'If you are searching for the real website development cost in Delhi or anywhere in India in 2026, pricing can feel confusing — quotes range anywhere from ₹3,000 templates to ₹2,50,000 agency builds. At Lush Software Development in Greater Kailash-1, New Delhi, we believe founders and business owners deserve transparent pricing before a single line of code is written.\n\n## 1. Starter Static Website (Starting ₹5,999 · 24–48 Hours)\nBest for local businesses, clinics, consultants, and startups that need a fast, credible online presence quickly. Includes 2 custom pages (Home and About/Contact), mobile-responsive layout, direct WhatsApp & call integration, basic on-page SEO meta tags, and 1 round of design revision.\n\n## 2. Business & Corporate Website (Starting ₹9,999 · 48 Hours)\nDesigned for growing companies that want to rank on Google and convert ad traffic into enquiries. Includes up to 5 custom-designed pages, mobile-first performance optimization, direct WhatsApp and enquiry form integration, on-page SEO structure, and 2 rounds of revisions.\n\n## 3. E-Commerce Website Development (Starting ₹21,999 · 4–6 Days)\nBuilt for D2C brands and retail stores selling online across India. Includes up to 15 pages and product catalogue setup, Razorpay payment gateway (UPI, Cards, NetBanking), shipping integration, mobile-optimized cart and fast checkout, and 3 rounds of revisions.\n\n## 4. Custom Web Solutions & Business Platforms\nWhen off-the-shelf websites are not enough — such as booking engines, internal CRM dashboards, client portals, or SaaS tools — custom Next.js and database engineering gives you full control over speed, security, and scalability.\n\n## What Actually Affects Website Cost in Delhi NCR?\n- Number of custom page layouts and interactive sections\n- Payment gateway (Razorpay/UPI), admin dashboard, or real-time database needs\n- Technical SEO setup (canonical URLs, sitemap.xml, schema markup, Core Web Vitals)\n- Domain and hosting (keep in mind: domain registration is always billed separately so you retain 100% ownership)\n\n## How to Choose the Right Website Designing Company in Delhi\n- Check live mobile speed and real production sites — not just screenshots\n- Confirm whether SEO tags, robots.txt, and sitemap.xml are included by default\n- Ensure your enquiries go directly to your dashboard and WhatsApp without middlemen\n\n## Frequently Asked Questions\n- How fast can my website go live? Starter and business websites launch in 24–48 hours; e-commerce stores take 4–6 days.\n- Is a domain included in the package? No, domains are purchased in your own name so you keep full ownership.\n- Can I upgrade later? Yes — every Lush build is modular so you can add e-commerce, blogs, or an admin panel anytime.\n\nReady to get an exact quote? Call or WhatsApp Lush Software Development at +91 79999 99477 or email info@lushsoftwaredevelopment.com.',
    '/images/architecture.webp',
    'Web Development',
    '6 min read',
    'Website Development Cost in Delhi & India (2026 Guide) | Lush',
    'Compare website development cost in Delhi & India (2026): static websites from ₹5,999, business sites ₹9,999, e-commerce ₹21,999 & custom web apps.',
    '["Website Development Cost in Delhi", "Website Designing Company in Delhi", "Website Development Company in New Delhi", "Business Website Pricing India", "Custom Web Development Delhi", "Lush Software Development"]'::jsonb,
    true
  ),
  (
    'ecommerce-website-with-razorpay-upi-india',
    'Building a High-Converting E-Commerce Store in India with UPI & Razorpay',
    'Learn how Indian D2C brands and retailers increase checkout conversions with mobile-first UX, native UPI & Razorpay payments, server-side security, and technical SEO.',
    E'More than 75% of e-commerce traffic in India comes from smartphones. Yet most online stores lose ready-to-buy shoppers because of slow pages, cluttered product grids, or clunky checkout flows. Building a high-converting e-commerce website in India requires engineering specifically for Indian buyers and mobile networks.\n\n## 1. Mobile-First Product Discovery\nShoppers decide in the first 3 seconds whether they trust your store. Clean typography, crisp product photography, clear INR pricing, and effortless category navigation keep visitors browsing instead of bouncing back to marketplaces.\n\n## 2. Native UPI & Razorpay Checkout Integration\nIn India, UPI accounts for the majority of digital transactions. Integrating Razorpay with instant UPI intent (Google Pay, PhonePe, Paytm), credit/debit cards, and netbanking removes checkout friction.\n\n- Server-side order creation so product prices are always verified from your database\n- Cryptographic HMAC-SHA256 signature verification before confirming any paid order\n- Instant order confirmation and WhatsApp notification so buyers feel confident immediately\n\n## 3. Technical SEO for Organic Product Traffic\nPaid ads get expensive quickly if your store does not rank organically. Every e-commerce website built by Lush Software Development includes clean URLs, fast Core Web Vitals, structured metadata, and an auto-updating XML sitemap so Google indexes your pages cleanly.\n\n## 4. Admin Control & Inventory Visibility\nA great storefront needs an equally clear backend. Managing products, pricing plans, enquiries, and payment statuses from one real-time admin dashboard saves hours every week.\n\n## Frequently Asked Questions\n- How much does an e-commerce website cost in Delhi? Packages at Lush Software Development start at ₹21,999 with Razorpay payment gateway and shipping setup.\n- How long does launch take? Most stores launch in 4 to 6 days.\n- Do you support UPI, Cards, and NetBanking? Yes, full Razorpay checkout is included.\n\nPlanning to launch or upgrade your online store? Reach out to Lush Software Development in Greater Kailash-1, New Delhi at +91 79999 99477 or info@lushsoftwaredevelopment.com.',
    '/images/cosmetics.webp',
    'E-Commerce',
    '5 min read',
    'E-Commerce Website Development with Razorpay & UPI | Lush Delhi',
    'Build a high-converting e-commerce website in India with native UPI, Razorpay checkout, mobile-first UX, and SEO. Starting ₹21,999 in New Delhi.',
    '["E-commerce Website Development", "E-commerce Website Development Company in Delhi", "Online Store Development India", "Razorpay UPI Integration", "Ecommerce Developer New Delhi"]'::jsonb,
    true
  ),
  (
    'mobile-app-vs-custom-web-app-for-business',
    'Mobile App vs. Custom Web Platform: What Should Your Business Build First?',
    'A practical decision guide for startups and businesses in Delhi NCR & India comparing Android/iOS mobile apps vs. custom web platforms on cost, speed, and ROI.',
    E'One of the most common questions founders ask Lush Software Development in New Delhi is whether to invest first in an Android/iOS mobile app or a custom web platform. Building the wrong one first wastes months of budget — here is a clear framework to decide.\n\n## When a Custom Web Platform Should Come First\nA modern web application (built with Next.js and cloud databases like Supabase) works on every phone, tablet, and desktop browser with zero app-store downloads.\n\n- Customers find you through Google Search, Google Maps, or Google Ads\n- You need custom admin dashboards, booking systems, CRM workflows, or client portals\n- You want faster launch timelines (days/weeks instead of months) and lower initial cost\n- You want instant updates without waiting for Play Store or App Store approvals\n\n## When a Mobile App (Android & iOS) Wins\nA dedicated mobile app becomes essential once you have repeat daily users or device-level workflows.\n\n- Push notifications for order updates, reminders, or retention\n- Live GPS tracking, camera scanning, or offline field operations\n- Loyalty programmes, marketplaces, or high-frequency consumer habits\n\n## The Smartest Strategy: Shared Backend Architecture\nYou do not have to choose blindly. At Lush Software Development (Greater Kailash-1, New Delhi), we design clean REST APIs and scalable databases so your custom web platform can launch first, and your Android/iOS app can plug into the exact same backend when you are ready to scale.\n\n## Frequently Asked Questions\n- Which is cheaper to launch first? A custom web platform is almost always faster and more cost-effective for v1 validation.\n- Can a web app work well on mobile phones? Yes — mobile-first web apps feel instantaneous and convert directly to WhatsApp or UPI checkout.\n- Do you build both web platforms and mobile apps? Yes, we engineer custom web solutions as well as Android, iOS, and cross-platform mobile apps.\n\nWant help choosing the right roadmap? Talk to our studio at +91 79999 99477 or info@lushsoftwaredevelopment.com.',
    '/images/interior.webp',
    'Mobile & Strategy',
    '6 min read',
    'Mobile App vs Custom Web App for Business | Lush Software Development',
    'Should your business build a mobile app or a custom web platform first? Compare cost, SEO, and ROI with Lush Software Development, New Delhi.',
    '["Mobile App Development Company Delhi", "Custom Web Solutions India", "Android iOS App Development", "Custom Software Development New Delhi", "Software Company Greater Kailash"]'::jsonb,
    true
  ),
  (
    'how-to-rank-business-website-on-google-delhi-ncr',
    'How to Rank Your Business Website on Google in Delhi NCR (2026 Local SEO Guide)',
    'A step-by-step local SEO playbook for businesses in Delhi NCR — technical speed, schema markup, Google Business Profile signals, and high-intent service pages.',
    E'Launching a website is only half the job — ranking on the first page of Google when customers in Delhi NCR search for your service is what drives consistent organic leads without paying for every click.\n\n## 1. Fix Your Technical Foundation First\nGoogle rewards websites that load fast on 4G mobile networks and follow clean crawlability standards.\n\n- Single canonical HTTPS URL (redirecting HTTP and duplicate hosts cleanly)\n- Dynamic XML sitemap and robots.txt blocking private admin routes\n- Clean semantic headings (one H1 per page, clear H2 sections)\n- Fast mobile Core Web Vitals with optimized WebP/SVG assets\n\n## 2. Add LocalBusiness & Service JSON-LD Schema\nStructured data tells Google your exact business name, Greater Kailash-1 / New Delhi address, phone number, and service catalogue. At Lush Software Development, every website ships with JSON-LD schema and Open Graph metadata out of the box.\n\n## 3. Connect Your Website to Google Business Profile\nKeep your Name, Address, and Phone (NAP) identical across your website footer, schema markup, and Google Business Profile. Publish regular updates and link directly to your service or blog pages.\n\n## 4. Publish Location & Problem-Focused Blog Articles\nInstead of generic posts, write detailed guides answering real buyer questions — pricing, timelines, comparisons, and checklists specific to Delhi NCR and India.\n\n## Frequently Asked Questions\n- How long does local SEO take to show results? Initial indexing happens in days; competitive keyword movement typically builds over 4–12 weeks.\n- Do Lush websites come SEO-ready? Yes — canonical tags, sitemap.xml, robots.txt, and JSON-LD schema are built in from day one.\n\nWant an SEO-ready website built for Google rankings? Call or WhatsApp +91 79999 99477 or email info@lushsoftwaredevelopment.com.',
    '/images/silk.webp',
    'SEO & Growth',
    '5 min read',
    'Rank Business Website on Google in Delhi NCR (2026 SEO Guide) | Lush',
    'Practical local SEO guide for Delhi NCR businesses: technical speed, JSON-LD schema, Google Business Profile, and content strategy.',
    '["SEO Friendly Website Development Delhi", "Local SEO for Business Website India", "Google Ranking Website Design Delhi NCR", "Core Web Vitals Optimization India"]'::jsonb,
    true
  ),
  (
    'custom-crm-booking-dashboard-for-indian-businesses',
    'Why Growing Businesses Need a Custom Booking & Admin Dashboard Instead of Spreadsheets',
    'How replacing manual Excel sheets with a custom web dashboard eliminates missed enquiries, tracks Razorpay payments in real time, and saves hours every week.',
    E'Most growing service businesses start by tracking leads in WhatsApp chats and Excel spreadsheets. That works for 5 enquiries a week — but as soon as ad campaigns or Google traffic scale up, leads get lost, follow-ups are delayed, and payment tracking turns messy.\n\n## Signs You Have Outgrown Spreadsheets\n- Multiple team members editing different copies of the same enquiry sheet\n- No instant visibility into which leads are new, contacted, or closed\n- Manual reconciliation between Razorpay payments and client enquiries\n- Updating service prices or packages requires calling a developer every time\n\n## What a Custom Admin Dashboard Solves\nAt Lush Software Development in New Delhi, our custom web platforms pair a fast public website with a secure, role-protected studio dashboard:\n\n- Real-time enquiry and payment sync (backed by PostgreSQL / Supabase)\n- One-click status updates, search filters, pagination, and CSV export\n- Live control over services, pricing plans, and SEO blog posts\n- Direct one-tap WhatsApp reply links pre-filled with the client''s name and project\n\n## Built for Speed, Security & Ownership\nUnlike expensive SaaS subscriptions with per-user fees, a custom web dashboard belongs to your business, enforces strict server-side authentication, and scales cleanly as your team grows.\n\n## Frequently Asked Questions\n- Can I manage pricing and blogs myself without coding? Yes — our admin panel lets you update plans, services, and blogs in real time.\n- Is my business data secure? Yes — protected by HTTP-only signed sessions, rate limiting, and database row-level security.\n\nReady to automate your workflow? Contact Lush Software Development at +91 79999 99477 or info@lushsoftwaredevelopment.com.',
    '/images/architecture.webp',
    'Custom Software',
    '5 min read',
    'Custom Booking & Admin Dashboard Development India | Lush',
    'Replace manual spreadsheets with a custom web dashboard, real-time enquiry & Razorpay payment tracking. Built in New Delhi.',
    '["Custom Web Solutions Delhi", "Custom Admin Dashboard Development", "Booking System Development India", "Business Automation Software New Delhi"]'::jsonb,
    true
  ),
  (
    'whatsapp-business-website-integration-for-leads',
    'How Direct WhatsApp Integration Doubles Website Lead Conversions in India',
    'Why Indian customers prefer instant WhatsApp conversations over slow email forms — and how combining dashboard logging with pre-filled WhatsApp messages wins more clients.',
    E'In India, buyers rarely wait 24 hours for an email reply. When a prospect visits your website from Google Search or an ad, they want immediate clarity on pricing, timeline, and next steps. Direct WhatsApp integration bridges that gap instantly.\n\n## Why Email-Only Contact Forms Lose Leads\nStandard contact forms feel like a black hole — visitors submit their details and have no idea if anyone read them. By the time a team replies the next day, the customer has already contacted two competitors.\n\n## The Dual-Delivery Pattern (Dashboard + WhatsApp)\nAt Lush Software Development, we engineer a dual-delivery enquiry flow that gives you both reliability and speed:\n\n- Every enquiry is validated and saved securely to your studio admin dashboard first\n- Immediately after saving, a pre-filled WhatsApp message opens with the client''s name, selected service, plan, and project details\n- Even if a browser blocks popups, a clear fallback button lets the visitor open the pre-filled WhatsApp chat in one tap\n- For paid bookings via Razorpay, the WhatsApp summary automatically includes the verified payment ID and amount\n\n## Best Practices for High-Converting WhatsApp Buttons\n- Keep a subtle floating WhatsApp button accessible on both mobile and desktop\n- Pre-fill context (service or plan name) so you never have to ask ''Hi, what are you looking for?''\n- Track every submission in your database so zero leads slip through\n\n## Frequently Asked Questions\n- Is WhatsApp integration included in Lush starter plans? Yes — even our ₹5,999 Starter Static Website includes direct WhatsApp integration.\n- Can we combine Razorpay Pay Now with WhatsApp? Yes — verified payments automatically generate a confirmation WhatsApp summary.\n\nWant this dual WhatsApp + dashboard flow on your website? Message or call +91 79999 99477 or email info@lushsoftwaredevelopment.com.',
    '/images/cosmetics.webp',
    'Conversion & UX',
    '5 min read',
    'WhatsApp Business Website Integration for More Leads | Lush Delhi',
    'Double website lead conversions in India with dual WhatsApp + admin dashboard enquiry integration and Razorpay checkout. Lush New Delhi.',
    '["WhatsApp Integration for Business Website", "Lead Generation Website Design India", "Website with WhatsApp Enquiry Form", "Lush Software Development New Delhi"]'::jsonb,
    true
  )
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  image_url = excluded.image_url,
  category = excluded.category,
  read_time = excluded.read_time,
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description,
  keywords = excluded.keywords,
  is_published = excluded.is_published,
  updated_at = now();
