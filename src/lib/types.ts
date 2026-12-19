export type ServiceIconKey =
  | "globe"
  | "shopping-bag"
  | "layout-dashboard"
  | "smartphone"
  | "code"
  | "sparkles";

export type ServiceItem = {
  id: string;
  number: string;
  title: string;
  description: string;
  icon_key: ServiceIconKey | string;
  form_value: string;
  discipline: string;
  sort_order: number;
  is_active: boolean;
};

export type PricingPlanItem = {
  id: string;
  number: string;
  name: string;
  price_amount: number | null;
  price_display: string;
  price_note: string;
  features: string[];
  cta: string;
  form_value: string;
  featured: boolean;
  tag: string | null;
  allow_pay: boolean;
  allow_without_pay: boolean;
  sort_order: number;
  is_active: boolean;
};

export type PaymentMode = "pay" | "without_pay";
export type PaymentStatus = "pending" | "paid" | "failed";
export type EnquiryStatus = "new" | "contacted" | "closed";

export type EnquiryItem = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  description: string;
  status: EnquiryStatus;
  created_at: string;
};

export type PaymentItem = {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  project_title: string;
  amount_inr: number;
  status: PaymentStatus;
  provider: string;
  reference_id: string | null;
  paid_at: string | null;
  created_at: string;
};

export type BlogPostItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  category: string;
  read_time: string;
  meta_title: string | null;
  meta_description: string | null;
  keywords: string[];
  is_published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type NotificationType = "enquiry" | "payment";
export type NotificationEmailStatus = "pending" | "sent" | "failed" | "skipped" | "unknown";
export type NotificationEmailProvider = "resend" | "smtp";

export type AdminNotificationItem = {
  id: string;
  type: NotificationType | string;
  reference_id: string;
  title: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  email_status: NotificationEmailStatus | string;
  email_provider: NotificationEmailProvider | string | null;
  email_attempts: number;
  email_error: string | null;
  last_email_attempt_at: string | null;
  email_sent_at: string | null;
  created_at: string;
  updated_at: string;
};
