"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Inbox,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  BlogPostItem,
  EnquiryItem,
  EnquiryStatus,
  PaymentItem,
  PaymentStatus,
  PricingPlanItem,
  ServiceItem,
} from "@/lib/types";
import { cn } from "@/utils/cn";
import { NotificationBell } from "@/components/admin/NotificationBell";

type Tab = "enquiries" | "payments" | "services" | "plans" | "blogs";
const PAGE_SIZE = 10;

function PaginationBar({
  page,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalItems: number;
  onPageChange: (next: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  if (totalItems <= PAGE_SIZE) return null;

  const start = (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(totalItems, page * PAGE_SIZE);

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-muted">
      <span>
        Showing {start}–{end} of {totalItems}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-1.5 text-sm text-soft hover:border-gold/50 hover:text-gold disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
          Prev
        </button>
        <span className="px-2 font-mono text-xs text-soft">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-1.5 text-sm text-soft hover:border-gold/50 hover:text-gold disabled:opacity-40"
        >
          Next
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escape = (val: string | number | null | undefined) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n",
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboard({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("enquiries");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [uploadingBlogTarget, setUploadingBlogTarget] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [plans, setPlans] = useState<PricingPlanItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentStatus>("all");

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [showNewService, setShowNewService] = useState(false);
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [showNewBlog, setShowNewBlog] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);
  const [bellRefreshKey, setBellRefreshKey] = useState(0);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    tone?: "danger" | "default";
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [enquiriesPage, setEnquiriesPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [servicesPage, setServicesPage] = useState(1);
  const [plansPage, setPlansPage] = useState(1);
  const [blogsPage, setBlogsPage] = useState(1);

  const [newService, setNewService] = useState({
    number: "05",
    title: "",
    description: "",
    icon_key: "globe",
    form_value: "",
    discipline: "",
    sort_order: 5,
  });

  const [newPlan, setNewPlan] = useState({
    number: "07",
    name: "",
    price_amount: "",
    price_display: "",
    price_note: "Delivery in 5–7 days · No domain",
    featuresText: "",
    cta: "Get Started",
    form_value: "Website Development",
    tag: "",
    featured: false,
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 7,
  });

  const [newBlog, setNewBlog] = useState({
    title: "",
    slug: "",
    image_url: "",
    category: "Web Development",
    read_time: "4 min read",
    excerpt: "",
    content: "",
    meta_title: "",
    meta_description: "",
    keywordsText: "",
    is_published: true,
  });

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const requestConfirm = (options: {
    title: string;
    description: string;
    confirmLabel: string;
    tone?: "danger" | "default";
    onConfirm: () => Promise<void> | void;
  }) => {
    setConfirmModal(options);
  };

  const handleConfirmAction = async () => {
    if (!confirmModal || confirmBusy) return;
    setConfirmBusy(true);
    try {
      await confirmModal.onConfirm();
      setConfirmModal(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const [enqRes, srvRes, plnRes, blgRes] = await Promise.all([
        fetch("/api/admin/enquiries", { cache: "no-store" }),
        fetch("/api/admin/services", { cache: "no-store" }),
        fetch("/api/admin/plans", { cache: "no-store" }),
        fetch("/api/admin/blogs", { cache: "no-store" }).catch(() => null),
      ]);

      const [enqJson, srvJson, plnJson, blgJson] = await Promise.all([
        enqRes.json(),
        srvRes.json(),
        plnRes.json(),
        blgRes && blgRes.ok ? blgRes.json().catch(() => ({ blogs: [] })) : Promise.resolve({ blogs: [] }),
      ]);

      if (!enqRes.ok) throw new Error(enqJson.error || "Failed to load enquiries");
      if (!srvRes.ok) throw new Error(srvJson.error || "Failed to load services");
      if (!plnRes.ok) throw new Error(plnJson.error || "Failed to load plans");

      setEnquiries(enqJson.enquiries ?? []);
      setPayments(enqJson.payments ?? []);
      setServices(srvJson.services ?? []);
      setPlans(plnJson.plans ?? []);
      setBlogs(blgJson.blogs ?? []);
      setBellRefreshKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openEnquiryById = useCallback(
    (enquiryId: string) => {
      const target = enquiries.find((item) => item.id === enquiryId);
      if (target) {
        setTab("enquiries");
        setSelectedEnquiry(target);
      }
    },
    [enquiries],
  );

  useEffect(() => {
    if (enquiries.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const enquiryId = params.get("enquiryId");
    if (!enquiryId) return;
    const target = enquiries.find((item) => item.id === enquiryId);
    if (target) {
      setTab("enquiries");
      setSelectedEnquiry(target);
      params.delete("enquiryId");
      const next = params.toString();
      window.history.replaceState(
        null,
        "",
        next ? `${window.location.pathname}?${next}` : window.location.pathname,
      );
    }
  }, [enquiries]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (editingServiceId || editingPlanId || editingBlogId) return;
      loadAll(true);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, editingServiceId, editingPlanId, editingBlogId, loadAll]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirmModal) {
          if (!confirmBusy) setConfirmModal(null);
          return;
        }
        setSelectedEnquiry(null);
        setSelectedPayment(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmModal, confirmBusy]);

  const signOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      setSelectedEnquiry((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
      notify("Enquiry status updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingId(null);
    }
  };

  const deleteEnquiry = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/enquiries?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete enquiry");
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      setSelectedEnquiry((prev) => (prev && prev.id === id ? null : prev));
      notify("Enquiry deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  const deletePayment = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(
        `/api/admin/enquiries?type=payment&id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      if (!res.ok) throw new Error("Failed to delete payment");
      setPayments((prev) => prev.filter((p) => p.id !== id));
      setSelectedPayment((prev) => (prev && prev.id === id ? null : prev));
      notify("Payment deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  const saveService = async (service: ServiceItem) => {
    setSavingId(service.id);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save service");
      setServices((prev) => prev.map((s) => (s.id === service.id ? data.service : s)));
      setEditingServiceId(null);
      notify("Service updated on live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const reorderService = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    const current = services[index];
    const neighbor = services[targetIndex];
    const nextCurrent = { ...current, sort_order: neighbor.sort_order };
    const nextNeighbor = { ...neighbor, sort_order: current.sort_order };

    const updatedList = [...services];
    updatedList[index] = nextNeighbor;
    updatedList[targetIndex] = nextCurrent;
    setServices(updatedList);

    setSavingId(current.id);
    try {
      await Promise.all([
        fetch("/api/admin/services", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: nextCurrent.id, sort_order: nextCurrent.sort_order }),
        }),
        fetch("/api/admin/services", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: nextNeighbor.id, sort_order: nextNeighbor.sort_order }),
        }),
      ]);
      notify("Service order updated.");
    } catch {
      setError("Failed to reorder services.");
    } finally {
      setSavingId(null);
    }
  };

  const createService = async () => {
    if (!newService.title.trim()) return;
    setSavingId("new-service");
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newService,
          form_value: newService.form_value.trim() || newService.title.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add service");
      setServices((prev) => [...prev, data.service]);
      setNewService({
        number: String(services.length + 2).padStart(2, "0"),
        title: "",
        description: "",
        icon_key: "globe",
        form_value: "",
        discipline: "",
        sort_order: services.length + 2,
      });
      setShowNewService(false);
      notify("New service added to live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSavingId(null);
    }
  };

  const deleteService = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete service");
      setServices((prev) => prev.filter((s) => s.id !== id));
      notify("Service removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  const savePlan = async (plan: PricingPlanItem) => {
    setSavingId(plan.id);
    try {
      const res = await fetch("/api/admin/plans", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(plan),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save plan");
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.plan : p)));
      setEditingPlanId(null);
      notify("Pricing plan updated on live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const reorderPlan = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= plans.length) return;
    const current = plans[index];
    const neighbor = plans[targetIndex];
    const nextCurrent = { ...current, sort_order: neighbor.sort_order };
    const nextNeighbor = { ...neighbor, sort_order: current.sort_order };

    const updatedList = [...plans];
    updatedList[index] = nextNeighbor;
    updatedList[targetIndex] = nextCurrent;
    setPlans(updatedList);

    setSavingId(current.id);
    try {
      await Promise.all([
        fetch("/api/admin/plans", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: nextCurrent.id, sort_order: nextCurrent.sort_order }),
        }),
        fetch("/api/admin/plans", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: nextNeighbor.id, sort_order: nextNeighbor.sort_order }),
        }),
      ]);
      notify("Plan order updated.");
    } catch {
      setError("Failed to reorder plans.");
    } finally {
      setSavingId(null);
    }
  };

  const createPlan = async () => {
    if (!newPlan.name.trim()) return;
    setSavingId("new-plan");
    try {
      const res = await fetch("/api/admin/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: newPlan.number,
          name: newPlan.name,
          price_amount: newPlan.price_amount ? Number(newPlan.price_amount) : null,
          price_display: newPlan.price_display || undefined,
          price_note: newPlan.price_note,
          features: newPlan.featuresText,
          cta: newPlan.cta,
          form_value: newPlan.form_value,
          tag: newPlan.tag || null,
          featured: newPlan.featured,
          allow_pay: newPlan.allow_pay,
          allow_without_pay: newPlan.allow_without_pay,
          sort_order: newPlan.sort_order,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add plan");
      setPlans((prev) => [...prev, data.plan]);
      setNewPlan({
        number: String(plans.length + 2).padStart(2, "0"),
        name: "",
        price_amount: "",
        price_display: "",
        price_note: "Delivery in 5–7 days · No domain",
        featuresText: "",
        cta: "Get Started",
        form_value: "Website Development",
        tag: "",
        featured: false,
        allow_pay: true,
        allow_without_pay: true,
        sort_order: plans.length + 2,
      });
      setShowNewPlan(false);
      notify("New pricing plan added to live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSavingId(null);
    }
  };

  const deletePlan = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/plans?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete plan");
      setPlans((prev) => prev.filter((p) => p.id !== id));
      notify("Plan removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  const createBlog = async () => {
    setSavingId("new-blog");
    try {
      const res = await fetch("/api/admin/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newBlog,
          keywords: newBlog.keywordsText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish blog post");
      setBlogs((prev) => [data.blog, ...prev]);
      setNewBlog({
        title: "",
        slug: "",
        image_url: "",
        category: "Web Development",
        read_time: "4 min read",
        excerpt: "",
        content: "",
        meta_title: "",
        meta_description: "",
        keywordsText: "",
        is_published: true,
      });
      setShowNewBlog(false);
      notify("Blog post saved and synced to live site & sitemap.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSavingId(null);
    }
  };

  const saveBlog = async (blog: BlogPostItem) => {
    setSavingId(blog.id);
    try {
      const res = await fetch("/api/admin/blogs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(blog),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update blog post");
      setBlogs((prev) => prev.map((b) => (b.id === blog.id ? data.blog : b)));
      setEditingBlogId(null);
      notify("Blog post updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const deleteBlog = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/blogs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete blog post");
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      notify("Blog post deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSavingId(null);
    }
  };

  const uploadBlogImage = async (file: File, targetId: string) => {
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller.");
      return;
    }
    setUploadingBlogTarget(targetId);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || "Image upload failed");
      }

      if (targetId === "new") {
        setNewBlog((b) => ({ ...b, image_url: data.url! }));
      } else {
        setBlogs((prev) =>
          prev.map((b) => (b.id === targetId ? { ...b, image_url: data.url! } : b)),
        );
      }
      notify("Cover image uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingBlogTarget(null);
    }
  };

  const kpis = useMemo(() => {
    const newEnquiries = enquiries.filter((e) => e.status === "new").length;
    const paidRows = payments.filter((p) => p.status === "paid");
    const totalRevenue = paidRows.reduce((sum, p) => sum + (p.amount_inr || 0), 0);
    const activeServices = services.filter((s) => s.is_active).length;
    const activePlans = plans.filter((p) => p.is_active).length;
    const payPlans = plans.filter((p) => p.is_active && p.allow_pay).length;

    return {
      newEnquiries,
      totalEnquiries: enquiries.length,
      paidCount: paidRows.length,
      totalRevenue,
      activeServices,
      totalServices: services.length,
      activePlans,
      payPlans,
    };
  }, [enquiries, payments, services, plans]);

  const q = searchQuery.trim().toLowerCase();

  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((item) => {
        if (statusFilter !== "all" && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.full_name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.service.toLowerCase().includes(q) ||
          item.budget.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }),
    [enquiries, statusFilter, q],
  );

  const filteredPayments = useMemo(
    () =>
      payments.filter((item) => {
        if (paymentFilter !== "all" && item.status !== paymentFilter) return false;
        if (!q) return true;
        return (
          item.client_name.toLowerCase().includes(q) ||
          item.client_email.toLowerCase().includes(q) ||
          item.client_phone.toLowerCase().includes(q) ||
          item.project_title.toLowerCase().includes(q) ||
          (item.reference_id ?? "").toLowerCase().includes(q)
        );
      }),
    [payments, paymentFilter, q],
  );

  useEffect(() => {
    setEnquiriesPage(1);
    setPaymentsPage(1);
  }, [searchQuery, statusFilter, paymentFilter]);

  const pagedEnquiries = useMemo(
    () => filteredEnquiries.slice((enquiriesPage - 1) * PAGE_SIZE, enquiriesPage * PAGE_SIZE),
    [filteredEnquiries, enquiriesPage],
  );
  const pagedPayments = useMemo(
    () => filteredPayments.slice((paymentsPage - 1) * PAGE_SIZE, paymentsPage * PAGE_SIZE),
    [filteredPayments, paymentsPage],
  );
  const pagedServices = useMemo(
    () => services.slice((servicesPage - 1) * PAGE_SIZE, servicesPage * PAGE_SIZE),
    [services, servicesPage],
  );
  const pagedPlans = useMemo(
    () => plans.slice((plansPage - 1) * PAGE_SIZE, plansPage * PAGE_SIZE),
    [plans, plansPage],
  );
  const pagedBlogs = useMemo(
    () => blogs.slice((blogsPage - 1) * PAGE_SIZE, blogsPage * PAGE_SIZE),
    [blogs, blogsPage],
  );

  const navItems = [
    { id: "enquiries" as const, label: "Enquiries", count: enquiries.length, icon: Inbox },
    { id: "payments" as const, label: "Payments", count: payments.length, icon: CreditCard },
    { id: "services" as const, label: "Services", count: services.length, icon: Layers },
    { id: "plans" as const, label: "Pricing Plans", count: plans.length, icon: Package },
    { id: "blogs" as const, label: "SEO Blogs", count: blogs.length, icon: FileText },
  ];

  return (
    <div className="flex min-h-screen bg-[#08090B] text-ink">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen ? (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      ) : null}

      {/* Left Sidepanel (fixed height, zero scroll, collapsible on desktop) */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between overflow-hidden border-r border-line bg-[#0C0E11] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarCollapsed ? "lg:w-[76px] p-3" : "lg:w-64 p-5",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div>
          <div
            className={cn(
              "flex items-center border-b border-line pb-4",
              sidebarCollapsed ? "justify-center" : "justify-between",
            )}
          >
            {!sidebarCollapsed ? (
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-gold uppercase">
                  Lush Studio
                </p>
                <h1 className="font-display text-xl font-light text-ink">Admin Panel</h1>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden rounded-[4px] border border-line p-1.5 text-dim transition-colors hover:border-gold/50 hover:text-gold lg:inline-flex"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-full p-1 text-dim hover:text-ink lg:hidden"
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav aria-label="Admin sections" className="mt-5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => {
                    setTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center rounded-[4px] py-2 text-sm font-medium transition-colors",
                    sidebarCollapsed ? "justify-center px-2" : "justify-between px-3",
                    active
                      ? "bg-gold text-[#0A0B0D]"
                      : "text-soft hover:bg-[#14171C] hover:text-ink",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 shrink-0" />
                    {!sidebarCollapsed ? <span>{item.label}</span> : null}
                  </span>
                  {!sidebarCollapsed ? (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-xs",
                        active ? "bg-[#0A0B0D]/15 text-[#0A0B0D]" : "bg-[#15181D] text-dim",
                      )}
                    >
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-line pt-3">
            <Link
              href="/admin/notifications"
              title="Notifications"
              className={cn(
                "flex w-full items-center rounded-[4px] py-2 text-sm font-medium text-soft transition-colors hover:bg-[#14171C] hover:text-gold",
                sidebarCollapsed ? "justify-center px-2" : "justify-between px-3",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Bell className="size-4 shrink-0" />
                {!sidebarCollapsed ? <span>Notifications</span> : null}
              </span>
            </Link>
          </div>
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          {!sidebarCollapsed ? (
            <p className="truncate px-1 text-xs text-dim">{userEmail}</p>
          ) : null}
          <Link
            href="/"
            target="_blank"
            title="View Live Site"
            className={cn(
              "flex w-full items-center rounded-[4px] border border-line py-2.5 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold",
              sidebarCollapsed ? "justify-center px-2" : "justify-between px-3.5",
            )}
          >
            {!sidebarCollapsed ? <span>View Live Site</span> : null}
            <ExternalLink className="size-4 shrink-0" />
          </Link>
          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: "Sign out of Admin?",
                description:
                  "You will be logged out of the admin dashboard and redirected to the login page.",
                confirmLabel: "Sign out",
                tone: "danger",
                onConfirm: signOut,
              })
            }
            title="Sign out"
            className={cn(
              "flex w-full items-center rounded-[4px] border border-line py-2.5 text-sm text-muted transition-colors hover:border-[#6E4340] hover:text-[#E0A79F]",
              sidebarCollapsed ? "justify-center px-2" : "justify-between px-3.5",
            )}
          >
            {!sidebarCollapsed ? <span>Sign out</span> : null}
            <LogOut className="size-4 shrink-0" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-line bg-[#0C0E11]">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-[4px] border border-line p-2 text-soft hover:border-gold/50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-4" />
              </button>
              <h2 className="font-display text-xl font-light text-ink capitalize sm:text-2xl">
                {tab === "plans" ? "Pricing Plans" : tab}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <NotificationBell
                onOpenEnquiry={openEnquiryById}
                refreshKey={bellRefreshKey}
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm text-soft hover:border-gold/40">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="accent-[#D8B875]"
                />
                Auto-refresh
              </label>
              <button
                type="button"
                onClick={() => loadAll()}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold"
              >
                <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {toast ? (
          <div className="mb-6 flex items-center gap-2 rounded-[3px] border border-[#3F6353] bg-[#121C17] px-4 py-3 text-xs text-[#9ECDB5]">
            <Check className="size-4" />
            {toast}
          </div>
        ) : null}

        {error ? (
          <div className="mb-6 flex items-center justify-between rounded-[3px] border border-[#6E4340] bg-[#1B1211] px-4 py-3 text-xs text-[#E0A79F]">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {/* KPI Summary Strip */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-[4px] border border-line bg-[#101216] p-3.5">
            <p className="text-xs font-medium tracking-[0.14em] text-dim uppercase">
              Enquiries
            </p>
            <p className="mt-1 font-display text-2xl font-light text-ink sm:text-3xl">
              {kpis.totalEnquiries}
            </p>
            <p className="mt-0.5 text-sm text-gold">
              {kpis.newEnquiries} new awaiting reply
            </p>
          </div>

          <div className="rounded-[4px] border border-line bg-[#101216] p-3.5">
            <p className="text-xs font-medium tracking-[0.14em] text-dim uppercase">
              Paid Revenue
            </p>
            <p className="mt-1 font-display text-2xl font-light text-gold sm:text-3xl">
              ₹{kpis.totalRevenue.toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {kpis.paidCount} completed payment{kpis.paidCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-[4px] border border-line bg-[#101216] p-3.5">
            <p className="text-xs font-medium tracking-[0.14em] text-dim uppercase">
              Live Services
            </p>
            <p className="mt-1 font-display text-2xl font-light text-ink sm:text-3xl">
              {kpis.activeServices}
              <span className="text-lg text-dim"> / {kpis.totalServices}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">Dynamic on homepage</p>
          </div>

          <div className="rounded-[4px] border border-line bg-[#101216] p-3.5">
            <p className="text-xs font-medium tracking-[0.14em] text-dim uppercase">
              Active Plans
            </p>
            <p className="mt-1 font-display text-2xl font-light text-ink sm:text-3xl">
              {kpis.activePlans}
            </p>
            <p className="mt-0.5 text-sm text-muted">{kpis.payPlans} with Pay Now enabled</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-12 text-sm text-muted">
            <Loader2 className="size-4 animate-spin text-gold" />
            Loading dashboard data…
          </div>
        ) : null}

        {/* ENQUIRIES TAB */}
        {!loading && tab === "enquiries" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-dim" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, phone, email, service…"
                    className="field pl-10 text-base"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="field max-w-[190px] text-base"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="View mode"
                  className="inline-flex items-center rounded-full border border-line bg-[#101216] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                      viewMode === "list"
                        ? "bg-gold font-medium text-[#0A0B0D]"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    <List className="size-4" />
                    List
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                      viewMode === "grid"
                        ? "bg-gold font-medium text-[#0A0B0D]"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    <LayoutGrid className="size-4" />
                    Grid
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "lush-enquiries.csv",
                      ["Name", "Email", "Phone", "Service", "Plan/Mode", "Status", "Message", "Date"],
                      filteredEnquiries.map((e) => [
                        e.full_name,
                        e.email,
                        e.phone,
                        e.service,
                        e.budget,
                        e.status,
                        e.description,
                        e.created_at,
                      ]),
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold"
                >
                  <Download className="size-4" />
                  Export CSV
                </button>
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="rounded-[4px] border border-line bg-[#101216] p-10 text-center text-base text-dim">
                No enquiries match your filter.
              </div>
            ) : (
              <div>
                <div
                  className={cn(
                    viewMode === "grid"
                      ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
                      : "grid gap-3.5",
                  )}
                >
                  {pagedEnquiries.map((item) => {
                    const cleanPhone = item.phone.replace(/[^\d]/g, "");
                    const waReply = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                      `Hi ${item.full_name}, thanks for reaching out to Lush Software Development regarding ${item.service}.`,
                    )}`;

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedEnquiry(item)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedEnquiry(item);
                          }
                        }}
                        className={cn(
                          "cursor-pointer rounded-[5px] border border-line bg-[#101216] p-3.5 sm:p-4 transition-colors hover:border-gold/50 hover:bg-[#13161B] focus:outline-none focus-visible:border-gold",
                          viewMode === "grid" && "flex h-full flex-col justify-between",
                        )}
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg font-medium text-ink">{item.full_name}</h3>
                                <span
                                  className={cn(
                                    "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                                    item.status === "new"
                                      ? "bg-gold/15 text-gold"
                                      : item.status === "contacted"
                                        ? "bg-[#121C17] text-[#9ECDB5]"
                                        : "bg-[#191C22] text-muted",
                                  )}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-muted">
                                {item.email} · {item.phone} ·{" "}
                                <span className="font-medium text-soft">{item.service}</span>
                              </p>
                              <p className="mt-1 text-sm text-soft">
                                Plan / Payment:{" "}
                                <span className="font-medium text-gold">
                                  {item.budget || "No plan selected"}
                                </span>
                              </p>
                            </div>

                            {viewMode === "list" ? (
                              <div
                                className="flex flex-wrap items-center gap-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <select
                                  value={item.status}
                                  disabled={savingId === item.id}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value as EnquiryStatus;
                                    if (nextStatus === item.status) return;
                                    requestConfirm({
                                      title: "Update Enquiry Status?",
                                      description: `Change status for ${item.full_name} from "${item.status}" to "${nextStatus}"?`,
                                      confirmLabel: "Update Status",
                                      onConfirm: () => updateEnquiryStatus(item.id, nextStatus),
                                    });
                                  }}
                                  className="field min-w-[140px] py-2 text-sm"
                                >
                                  <option value="new">New</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="closed">Closed</option>
                                </select>

                                <a
                                  href={waReply}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3.5 py-2 text-sm text-gold transition-colors hover:bg-gold hover:text-[#0A0B0D]"
                                >
                                  <MessageCircle className="size-4" />
                                  WhatsApp
                                </a>

                                <button
                                  type="button"
                                  onClick={() =>
                                    requestConfirm({
                                      title: "Delete Enquiry?",
                                      description: `Permanently delete enquiry from ${item.full_name} (${item.email})? This cannot be undone.`,
                                      confirmLabel: "Delete Enquiry",
                                      tone: "danger",
                                      onConfirm: () => deleteEnquiry(item.id),
                                    })
                                  }
                                  disabled={savingId === item.id}
                                  aria-label="Delete enquiry"
                                  className="rounded-full border border-line p-2.5 text-dim transition-colors hover:border-[#6E4340] hover:text-[#E0A79F]"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                            ) : null}
                          </div>

                          <p
                            className={cn(
                              "mt-2.5 whitespace-pre-wrap rounded-[4px] border border-line/60 bg-[#0B0D10] p-2.5 text-[15px] leading-snug text-soft",
                              viewMode === "grid" ? "line-clamp-3" : "line-clamp-2",
                            )}
                          >
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2">
                          <span className="text-xs text-dim">
                            Received: {new Date(item.created_at).toLocaleString("en-IN")}
                          </span>
                          <span className="text-xs font-medium text-gold">
                            Click to view details →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <PaginationBar
                  page={enquiriesPage}
                  totalItems={filteredEnquiries.length}
                  onPageChange={setEnquiriesPage}
                />
              </div>
            )}
          </div>
        ) : null}

        {/* PAYMENTS TAB */}
        {!loading && tab === "payments" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-dim" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client, plan, Razorpay ID…"
                    className="field pl-10 text-base"
                  />
                </div>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value as typeof paymentFilter)}
                  className="field max-w-[190px] text-base"
                >
                  <option value="all">All Payments</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="View mode"
                  className="inline-flex items-center rounded-full border border-line bg-[#101216] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                      viewMode === "list"
                        ? "bg-gold font-medium text-[#0A0B0D]"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    <List className="size-4" />
                    List
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                      viewMode === "grid"
                        ? "bg-gold font-medium text-[#0A0B0D]"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    <LayoutGrid className="size-4" />
                    Grid
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "lush-payments.csv",
                      ["Client", "Email", "Phone", "Project", "Amount (INR)", "Status", "Provider", "Reference ID", "Date"],
                      filteredPayments.map((p) => [
                        p.client_name,
                        p.client_email,
                        p.client_phone,
                        p.project_title,
                        p.amount_inr,
                        p.status,
                        p.provider,
                        p.reference_id,
                        p.paid_at || p.created_at,
                      ]),
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold"
                >
                  <Download className="size-4" />
                  Export CSV
                </button>
              </div>
            </div>

            {filteredPayments.length === 0 ? (
              <div className="rounded-[4px] border border-line bg-[#101216] p-10 text-center text-base text-dim">
                No payments match your filter.
              </div>
            ) : (
              <div
                className={cn(
                  viewMode === "grid"
                    ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
                    : "grid gap-3.5",
                )}
              >
                {pagedPayments.map((p) => {
                  const cleanPhone = p.client_phone.replace(/[^\d]/g, "");
                  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hi ${p.client_name}, regarding your ${p.project_title} (${p.status.toUpperCase()}) with Lush Software Development.`,
                  )}`;
                  return (
                    <div
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedPayment(p)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedPayment(p);
                        }
                      }}
                      className={cn(
                        "cursor-pointer rounded-[5px] border border-line bg-[#101216] p-3.5 sm:p-4 transition-colors hover:border-gold/50 hover:bg-[#13161B] focus:outline-none focus-visible:border-gold",
                        viewMode === "list"
                          ? "flex flex-wrap items-center justify-between gap-3"
                          : "flex h-full flex-col justify-between gap-3",
                      )}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-lg font-medium text-ink">{p.client_name}</h3>
                          <span
                            className={cn(
                              "rounded-full px-3 py-0.5 text-xs font-medium tracking-[0.1em] uppercase",
                              p.status === "paid"
                                ? "bg-[#121C17] text-[#9ECDB5]"
                                : p.status === "pending"
                                  ? "bg-gold/10 text-gold"
                                  : "bg-[#1B1211] text-[#E0A79F]",
                            )}
                          >
                            {p.status} · ₹{p.amount_inr.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-muted">
                          {p.client_email} · {p.client_phone}
                        </p>
                        <p className="mt-1 text-sm font-medium text-soft">{p.project_title}</p>
                        {p.reference_id ? (
                          <p className="mt-1.5 font-mono text-xs text-gold/80">
                            Ref: {p.reference_id} ({p.provider})
                          </p>
                        ) : null}
                      </div>

                      <div
                        className="flex flex-wrap items-center justify-between gap-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-xs text-dim">
                          {new Date(p.paid_at || p.created_at).toLocaleString("en-IN")}
                        </span>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3.5 py-2 text-sm text-gold transition-colors hover:bg-gold hover:text-[#0A0B0D]"
                        >
                          <MessageCircle className="size-4" />
                          WhatsApp
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: "Delete Payment Record?",
                              description: `Permanently delete payment record for ${p.client_name} (₹${p.amount_inr})? This cannot be undone.`,
                              confirmLabel: "Delete Payment",
                              tone: "danger",
                              onConfirm: () => deletePayment(p.id),
                            })
                          }
                          disabled={savingId === p.id}
                          aria-label="Delete payment"
                          className="rounded-full border border-line p-2.5 text-dim transition-colors hover:border-[#6E4340] hover:text-[#E0A79F] disabled:opacity-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <PaginationBar
              page={paymentsPage}
              totalItems={filteredPayments.length}
              onPageChange={setPaymentsPage}
            />
          </div>
        ) : null}

        {/* SERVICES TAB */}
        {!loading && tab === "services" ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">
                Reorder, toggle visibility, or click Edit to update any service on the live site.
              </p>
              <button
                type="button"
                onClick={() => setShowNewService((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
              >
                {showNewService ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showNewService ? "Close" : "Add Service"}
              </button>
            </div>

            {showNewService ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newService.title.trim()) return;
                  requestConfirm({
                    title: "Add New Service?",
                    description: `Publish "${newService.title.trim()}" to the live website services section?`,
                    confirmLabel: "Add Service",
                    onConfirm: createService,
                  });
                }}
                className="rounded-[4px] border border-gold/30 bg-[#101216] p-5"
              >
                <h3 className="font-display text-xl font-light text-gold">Add New Service</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    placeholder="Number (e.g. 05)"
                    value={newService.number}
                    onChange={(e) => setNewService((p) => ({ ...p, number: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Service Title *"
                    required
                    value={newService.title}
                    onChange={(e) => setNewService((p) => ({ ...p, title: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Discipline (e.g. AI · Automation)"
                    value={newService.discipline}
                    onChange={(e) => setNewService((p) => ({ ...p, discipline: e.target.value }))}
                    className="field"
                  />
                  <select
                    value={newService.icon_key}
                    onChange={(e) => setNewService((p) => ({ ...p, icon_key: e.target.value }))}
                    className="field"
                  >
                    <option value="globe">Globe</option>
                    <option value="shopping-bag">Shopping Bag</option>
                    <option value="layout-dashboard">Dashboard</option>
                    <option value="smartphone">Smartphone</option>
                    <option value="code">Code</option>
                    <option value="sparkles">Sparkles</option>
                  </select>
                  <textarea
                    rows={2}
                    placeholder="Service description *"
                    required
                    value={newService.description}
                    onChange={(e) => setNewService((p) => ({ ...p, description: e.target.value }))}
                    className="field sm:col-span-2 lg:col-span-4"
                  />
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingId === "new-service"}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
                  >
                    <Plus className="size-3.5" />
                    Add Service
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-3">
              {pagedServices.map((service, idx) => {
                const index = (servicesPage - 1) * PAGE_SIZE + idx;
                const isEditing = editingServiceId === service.id;
                return (
                  <div
                    key={service.id}
                    className="rounded-[4px] border border-line bg-[#101216] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-dim">{service.number}</span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-medium text-ink">{service.title}</h3>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-medium uppercase",
                                service.is_active
                                  ? "bg-[#121C17] text-[#9ECDB5]"
                                  : "bg-[#1B1211] text-[#E0A79F]",
                              )}
                            >
                              {service.is_active ? "Active" : "Hidden"}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-dim">{service.discipline}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: "Reorder Service?",
                              description: `Move "${service.title}" up in the services list on the live site?`,
                              confirmLabel: "Move Up",
                              onConfirm: () => reorderService(index, -1),
                            })
                          }
                          disabled={index === 0 || savingId === service.id}
                          aria-label="Move up"
                          className="rounded-full border border-line p-2 text-muted hover:border-gold/40 hover:text-gold disabled:opacity-30"
                        >
                          <ArrowUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: "Reorder Service?",
                              description: `Move "${service.title}" down in the services list on the live site?`,
                              confirmLabel: "Move Down",
                              onConfirm: () => reorderService(index, 1),
                            })
                          }
                          disabled={index === services.length - 1 || savingId === service.id}
                          aria-label="Move down"
                          className="rounded-full border border-line p-2 text-muted hover:border-gold/40 hover:text-gold disabled:opacity-30"
                        >
                          <ArrowDown className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingServiceId(isEditing ? null : service.id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold"
                        >
                          <Pencil className="size-3" />
                          {isEditing ? "Close" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 border-t border-line pt-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Number
                            </label>
                            <input
                              value={service.number}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id ? { ...s, number: e.target.value } : s,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Title
                            </label>
                            <input
                              value={service.title}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id ? { ...s, title: e.target.value } : s,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Form Value
                            </label>
                            <input
                              value={service.form_value}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id ? { ...s, form_value: e.target.value } : s,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Icon
                            </label>
                            <select
                              value={service.icon_key}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id ? { ...s, icon_key: e.target.value } : s,
                                  ),
                                )
                              }
                              className="field"
                            >
                              <option value="globe">Globe</option>
                              <option value="shopping-bag">Shopping Bag</option>
                              <option value="layout-dashboard">Dashboard</option>
                              <option value="smartphone">Smartphone</option>
                              <option value="code">Code</option>
                              <option value="sparkles">Sparkles</option>
                            </select>
                          </div>
                          <div className="sm:col-span-2 lg:col-span-3">
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Discipline Tags
                            </label>
                            <input
                              value={service.discipline}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id ? { ...s, discipline: e.target.value } : s,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-soft">
                              <input
                                type="checkbox"
                                checked={service.is_active}
                                onChange={(e) =>
                                  setServices((prev) =>
                                    prev.map((s) =>
                                      s.id === service.id
                                        ? { ...s, is_active: e.target.checked }
                                        : s,
                                    ),
                                  )
                                }
                              />
                              Active on live site
                            </label>
                          </div>
                          <div className="sm:col-span-2 lg:col-span-4">
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={service.description}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === service.id
                                      ? { ...s, description: e.target.value }
                                      : s,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: "Delete Service?",
                                description: `Permanently remove "${service.title}" from the live website? This cannot be undone.`,
                                confirmLabel: "Delete Service",
                                tone: "danger",
                                onConfirm: () => deleteService(service.id),
                              })
                            }
                            disabled={savingId === service.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F]"
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: "Save Service Changes?",
                                description: `Update "${service.title}" on the live website?`,
                                confirmLabel: "Save Service",
                                onConfirm: () => saveService(service),
                              })
                            }
                            disabled={savingId === service.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
                          >
                            {savingId === service.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Check className="size-3.5" />
                            )}
                            Save Service
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <PaginationBar
              page={servicesPage}
              totalItems={services.length}
              onPageChange={setServicesPage}
            />
          </div>
        ) : null}

        {/* PRICING PLANS TAB */}
        {!loading && tab === "plans" ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">
                All prices are fetched strictly from the database. Edit or reorder plans below.
              </p>
              <button
                type="button"
                onClick={() => setShowNewPlan((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
              >
                {showNewPlan ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showNewPlan ? "Close" : "Add Plan"}
              </button>
            </div>

            {showNewPlan ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPlan.name.trim()) return;
                  requestConfirm({
                    title: "Add New Pricing Plan?",
                    description: `Publish "${newPlan.name.trim()}" to the live website pricing section?`,
                    confirmLabel: "Add Plan",
                    onConfirm: createPlan,
                  });
                }}
                className="rounded-[4px] border border-gold/30 bg-[#101216] p-5"
              >
                <h3 className="font-display text-xl font-light text-gold">Add New Pricing Plan</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    placeholder="Number (e.g. 07)"
                    value={newPlan.number}
                    onChange={(e) => setNewPlan((p) => ({ ...p, number: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Plan Name *"
                    required
                    value={newPlan.name}
                    onChange={(e) => setNewPlan((p) => ({ ...p, name: e.target.value }))}
                    className="field"
                  />
                  <input
                    type="number"
                    placeholder="Price in INR (e.g. 14999)"
                    value={newPlan.price_amount}
                    onChange={(e) => setNewPlan((p) => ({ ...p, price_amount: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Linked Service (e.g. Website Development)"
                    value={newPlan.form_value}
                    onChange={(e) => setNewPlan((p) => ({ ...p, form_value: e.target.value }))}
                    className="field"
                  />
                  <textarea
                    rows={3}
                    placeholder="Features (one per line)"
                    value={newPlan.featuresText}
                    onChange={(e) => setNewPlan((p) => ({ ...p, featuresText: e.target.value }))}
                    className="field sm:col-span-2 lg:col-span-4"
                  />
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingId === "new-plan"}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
                  >
                    <Plus className="size-3.5" />
                    Add Plan
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-3">
              {pagedPlans.map((plan, idx) => {
                const index = (plansPage - 1) * PAGE_SIZE + idx;
                const isEditing = editingPlanId === plan.id;
                return (
                  <div key={plan.id} className="rounded-[4px] border border-line bg-[#101216] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-dim">{plan.number}</span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-medium text-ink">{plan.name}</h3>
                            <span className="font-display text-xl text-gold">
                              {plan.price_display}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-medium uppercase",
                                plan.is_active
                                  ? "bg-[#121C17] text-[#9ECDB5]"
                                  : "bg-[#1B1211] text-[#E0A79F]",
                              )}
                            >
                              {plan.is_active ? "Active" : "Hidden"}
                            </span>
                            {plan.allow_pay ? (
                              <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs text-gold uppercase">
                                Pay Now
                              </span>
                            ) : null}
                            {plan.allow_without_pay ? (
                              <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted uppercase">
                                Free Enquiry
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-dim">{plan.price_note}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: "Reorder Pricing Plan?",
                              description: `Move "${plan.name}" up in the pricing section on the live site?`,
                              confirmLabel: "Move Up",
                              onConfirm: () => reorderPlan(index, -1),
                            })
                          }
                          disabled={index === 0 || savingId === plan.id}
                          aria-label="Move up"
                          className="rounded-full border border-line p-2 text-muted hover:border-gold/40 hover:text-gold disabled:opacity-30"
                        >
                          <ArrowUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: "Reorder Pricing Plan?",
                              description: `Move "${plan.name}" down in the pricing section on the live site?`,
                              confirmLabel: "Move Down",
                              onConfirm: () => reorderPlan(index, 1),
                            })
                          }
                          disabled={index === plans.length - 1 || savingId === plan.id}
                          aria-label="Move down"
                          className="rounded-full border border-line p-2 text-muted hover:border-gold/40 hover:text-gold disabled:opacity-30"
                        >
                          <ArrowDown className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPlanId(isEditing ? null : plan.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold"
                        >
                          <Pencil className="size-3" />
                          {isEditing ? "Close" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 border-t border-line pt-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Number
                            </label>
                            <input
                              value={plan.number}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, number: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Plan Name
                            </label>
                            <input
                              value={plan.name}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, name: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              DB Price (INR, blank = Custom)
                            </label>
                            <input
                              type="number"
                              value={plan.price_amount ?? ""}
                              onChange={(e) => {
                                const val = e.target.value === "" ? null : Number(e.target.value);
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id
                                      ? {
                                          ...p,
                                          price_amount: val,
                                          price_display:
                                            val !== null
                                              ? `₹${val.toLocaleString("en-IN")}`
                                              : "Let's Talk",
                                        }
                                      : p,
                                  ),
                                );
                              }}
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Price Display
                            </label>
                            <input
                              value={plan.price_display}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, price_display: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Price Note
                            </label>
                            <input
                              value={plan.price_note}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, price_note: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              CTA Label
                            </label>
                            <input
                              value={plan.cta}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, cta: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Linked Service
                            </label>
                            <input
                              value={plan.form_value}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, form_value: e.target.value } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Badge Tag (Optional)
                            </label>
                            <input
                              value={plan.tag ?? ""}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id ? { ...p, tag: e.target.value || null } : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>

                          <div className="sm:col-span-2 lg:col-span-4">
                            <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                              Features (One per line)
                            </label>
                            <textarea
                              rows={4}
                              value={plan.features.join("\n")}
                              onChange={(e) =>
                                setPlans((prev) =>
                                  prev.map((p) =>
                                    p.id === plan.id
                                      ? { ...p, features: e.target.value.split("\n") }
                                      : p,
                                  ),
                                )
                              }
                              className="field"
                            />
                          </div>

                          <div className="flex flex-wrap gap-5 sm:col-span-2 lg:col-span-4">
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-soft">
                              <input
                                type="checkbox"
                                checked={plan.allow_pay}
                                onChange={(e) =>
                                  setPlans((prev) =>
                                    prev.map((p) =>
                                      p.id === plan.id ? { ...p, allow_pay: e.target.checked } : p,
                                    ),
                                  )
                                }
                              />
                              Allow Pay Now
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-soft">
                              <input
                                type="checkbox"
                                checked={plan.allow_without_pay}
                                onChange={(e) =>
                                  setPlans((prev) =>
                                    prev.map((p) =>
                                      p.id === plan.id
                                        ? { ...p, allow_without_pay: e.target.checked }
                                        : p,
                                    ),
                                  )
                                }
                              />
                              Allow Free Enquiry
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-soft">
                              <input
                                type="checkbox"
                                checked={plan.featured}
                                onChange={(e) =>
                                  setPlans((prev) =>
                                    prev.map((p) =>
                                      p.id === plan.id ? { ...p, featured: e.target.checked } : p,
                                    ),
                                  )
                                }
                              />
                              Featured Highlight
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-xs text-soft">
                              <input
                                type="checkbox"
                                checked={plan.is_active}
                                onChange={(e) =>
                                  setPlans((prev) =>
                                    prev.map((p) =>
                                      p.id === plan.id ? { ...p, is_active: e.target.checked } : p,
                                    ),
                                  )
                                }
                              />
                              Active on live site
                            </label>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: "Delete Pricing Plan?",
                                description: `Permanently remove "${plan.name}" from the live website? This cannot be undone.`,
                                confirmLabel: "Delete Plan",
                                tone: "danger",
                                onConfirm: () => deletePlan(plan.id),
                              })
                            }
                            disabled={savingId === plan.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F]"
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: "Save Plan Changes?",
                                description: `Update "${plan.name}" on the live website?`,
                                confirmLabel: "Save Plan",
                                onConfirm: () => savePlan(plan),
                              })
                            }
                            disabled={savingId === plan.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
                          >
                            {savingId === plan.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Check className="size-3.5" />
                            )}
                            Save Plan
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <PaginationBar
              page={plansPage}
              totalItems={plans.length}
              onPageChange={setPlansPage}
            />
          </div>
        ) : null}

        {/* SEO BLOGS TAB */}
        {!loading && tab === "blogs" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Publish SEO articles directly to the homepage Journal section, `/blog`, and `/sitemap.xml`.
              </p>
              <button
                type="button"
                onClick={() => setShowNewBlog((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
              >
                {showNewBlog ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showNewBlog ? "Close" : "New Blog Post"}
              </button>
            </div>

            {showNewBlog ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestConfirm({
                    title: newBlog.is_published ? "Publish Blog Post?" : "Save Blog Draft?",
                    description: `${newBlog.is_published ? "Publish" : "Save draft"} "${newBlog.title.trim() || "Untitled post"}" and sync sitemap?`,
                    confirmLabel: newBlog.is_published ? "Publish Blog" : "Save Draft",
                    onConfirm: createBlog,
                  });
                }}
                className="space-y-4 rounded-[4px] border border-gold/30 bg-[#101216] p-5"
              >
                <h3 className="font-display text-xl font-light text-gold">Create SEO Blog Post</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    placeholder="Article Title *"
                    required
                    value={newBlog.title}
                    onChange={(e) => setNewBlog((b) => ({ ...b, title: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="URL Slug (auto-generated if blank)"
                    value={newBlog.slug}
                    onChange={(e) => setNewBlog((b) => ({ ...b, slug: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Category (e.g. Web Development)"
                    value={newBlog.category}
                    onChange={(e) => setNewBlog((b) => ({ ...b, category: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="Read Time (e.g. 4 min read)"
                    value={newBlog.read_time}
                    onChange={(e) => setNewBlog((b) => ({ ...b, read_time: e.target.value }))}
                    className="field"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    placeholder="Cover Image URL (e.g. /images/architecture.webp or https://...)"
                    value={newBlog.image_url}
                    onChange={(e) => setNewBlog((b) => ({ ...b, image_url: e.target.value }))}
                    className="field flex-1"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 px-4 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold hover:text-[#0A0B0D]">
                    {uploadingBlogTarget === "new" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingBlogTarget === "new" ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                      className="hidden"
                      disabled={uploadingBlogTarget === "new"}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadBlogImage(f, "new");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-dim">
                  Upload limit: Max 2 MB (PNG, JPG, WebP, AVIF · max 15 uploads/hr) or paste any image URL above.
                </p>
                {newBlog.image_url.trim() ? (
                  <img
                    src={newBlog.image_url.trim()}
                    alt="Cover preview"
                    className="h-32 w-full rounded-[3px] border border-line object-cover sm:w-64"
                  />
                ) : null}
                <textarea
                  rows={2}
                  required
                  placeholder="Excerpt / Summary *"
                  value={newBlog.excerpt}
                  onChange={(e) => setNewBlog((b) => ({ ...b, excerpt: e.target.value }))}
                  className="field w-full"
                />
                <textarea
                  rows={6}
                  required
                  placeholder="Full Article Content * (Use ## for subheadings and - for bullet points)"
                  value={newBlog.content}
                  onChange={(e) => setNewBlog((b) => ({ ...b, content: e.target.value }))}
                  className="field w-full"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    placeholder="SEO Meta Title (optional)"
                    value={newBlog.meta_title}
                    onChange={(e) => setNewBlog((b) => ({ ...b, meta_title: e.target.value }))}
                    className="field"
                  />
                  <input
                    placeholder="SEO Meta Description (optional)"
                    value={newBlog.meta_description}
                    onChange={(e) =>
                      setNewBlog((b) => ({ ...b, meta_description: e.target.value }))
                    }
                    className="field"
                  />
                </div>
                <input
                  placeholder="SEO Keywords (comma separated, e.g. Website Development Delhi, Next.js)"
                  value={newBlog.keywordsText}
                  onChange={(e) => setNewBlog((b) => ({ ...b, keywordsText: e.target.value }))}
                  className="field w-full"
                />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-soft">
                    <input
                      type="checkbox"
                      checked={newBlog.is_published}
                      onChange={(e) =>
                        setNewBlog((b) => ({ ...b, is_published: e.target.checked }))
                      }
                      className="accent-[#D8B875]"
                    />
                    Publish immediately
                  </label>
                  <button
                    type="submit"
                    disabled={savingId === "new-blog"}
                    className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright disabled:opacity-60"
                  >
                    {savingId === "new-blog" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Check className="size-3.5" />
                    )}
                    Publish Post
                  </button>
                </div>
              </form>
            ) : null}

            {blogs.length === 0 ? (
              <div className="rounded-[4px] border border-line bg-[#101216] p-8 text-center text-xs text-muted">
                No blog posts in database yet. Click &ldquo;New Blog Post&rdquo; to publish your first article.
              </div>
            ) : null}

            <div className="space-y-4">
              {pagedBlogs.map((blog) => {
                const isEditing = editingBlogId === blog.id;
                return (
                  <div
                    key={blog.id}
                    className="rounded-[4px] border border-line bg-[#101216] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-dim">
                          <span className="font-mono text-gold">{blog.category}</span>
                          <span>·</span>
                          <span>/blog/{blog.slug}</span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs uppercase",
                              blog.is_published
                                ? "bg-[#121C17] text-[#9ECDB5]"
                                : "bg-[#1B1211] text-[#E0A79F]",
                            )}
                          >
                            {blog.is_published ? "Published" : "Draft"}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-normal text-ink">
                          {blog.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/blog/${blog.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold"
                        >
                          <ExternalLink className="size-3" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingBlogId(isEditing ? null : blog.id)
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold"
                        >
                          <Pencil className="size-3" />
                          {isEditing ? "Close" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-5 space-y-4 border-t border-line pt-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <input
                            value={blog.title}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id ? { ...b, title: e.target.value } : b,
                                ),
                              )
                            }
                            placeholder="Title"
                            className="field"
                          />
                          <input
                            value={blog.slug}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id ? { ...b, slug: e.target.value } : b,
                                ),
                              )
                            }
                            placeholder="Slug"
                            className="field"
                          />
                          <input
                            value={blog.category}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id ? { ...b, category: e.target.value } : b,
                                ),
                              )
                            }
                            placeholder="Category"
                            className="field"
                          />
                          <input
                            value={blog.read_time}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id ? { ...b, read_time: e.target.value } : b,
                                ),
                              )
                            }
                            placeholder="Read Time"
                            className="field"
                          />
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            value={blog.image_url ?? ""}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id
                                    ? { ...b, image_url: e.target.value || null }
                                    : b,
                                ),
                              )
                            }
                            placeholder="Cover Image URL (e.g. /images/architecture.webp or https://...)"
                            className="field flex-1"
                          />
                          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 px-4 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold hover:text-[#0A0B0D]">
                            {uploadingBlogTarget === blog.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Upload className="size-3.5" />
                            )}
                            {uploadingBlogTarget === blog.id ? "Uploading..." : "Upload Image"}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                              className="hidden"
                              disabled={uploadingBlogTarget === blog.id}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadBlogImage(f, blog.id);
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                        <p className="text-[11px] text-dim">
                          Upload limit: Max 2 MB (PNG, JPG, WebP, AVIF · max 15 uploads/hr) or paste any image URL above.
                        </p>
                        {blog.image_url ? (
                          <img
                            src={blog.image_url}
                            alt={blog.title}
                            className="h-32 w-full rounded-[3px] border border-line object-cover sm:w-64"
                          />
                        ) : null}
                        <textarea
                          rows={2}
                          value={blog.excerpt}
                          onChange={(e) =>
                            setBlogs((prev) =>
                              prev.map((b) =>
                                b.id === blog.id ? { ...b, excerpt: e.target.value } : b,
                              ),
                            )
                          }
                          placeholder="Excerpt"
                          className="field w-full"
                        />
                        <textarea
                          rows={6}
                          value={blog.content}
                          onChange={(e) =>
                            setBlogs((prev) =>
                              prev.map((b) =>
                                b.id === blog.id ? { ...b, content: e.target.value } : b,
                              ),
                            )
                          }
                          placeholder="Content"
                          className="field w-full"
                        />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <input
                            value={blog.meta_title ?? ""}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id ? { ...b, meta_title: e.target.value } : b,
                                ),
                              )
                            }
                            placeholder="SEO Meta Title"
                            className="field"
                          />
                          <input
                            value={blog.meta_description ?? ""}
                            onChange={(e) =>
                              setBlogs((prev) =>
                                prev.map((b) =>
                                  b.id === blog.id
                                    ? { ...b, meta_description: e.target.value }
                                    : b,
                                ),
                              )
                            }
                            placeholder="SEO Meta Description"
                            className="field"
                          />
                        </div>
                        <input
                          value={blog.keywords.join(", ")}
                          onChange={(e) =>
                            setBlogs((prev) =>
                              prev.map((b) =>
                                b.id === blog.id
                                  ? {
                                      ...b,
                                      keywords: e.target.value
                                        .split(",")
                                        .map((k) => k.trim())
                                        .filter(Boolean),
                                    }
                                  : b,
                              ),
                            )
                          }
                          placeholder="SEO Keywords (comma separated)"
                          className="field w-full"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-soft">
                            <input
                              type="checkbox"
                              checked={blog.is_published}
                              onChange={(e) =>
                                setBlogs((prev) =>
                                  prev.map((b) =>
                                    b.id === blog.id
                                      ? { ...b, is_published: e.target.checked }
                                      : b,
                                  ),
                                )
                              }
                              className="accent-[#D8B875]"
                            />
                            Published
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: "Delete Blog Post?",
                                  description: `Permanently delete "${blog.title}"? This cannot be undone.`,
                                  confirmLabel: "Delete Blog",
                                  tone: "danger",
                                  onConfirm: () => deleteBlog(blog.id),
                                })
                              }
                              disabled={savingId === blog.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F]"
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: "Save Blog Changes?",
                                  description: `Update "${blog.title}" and sync live site & sitemap?`,
                                  confirmLabel: "Save Blog",
                                  onConfirm: () => saveBlog(blog),
                                })
                              }
                              disabled={savingId === blog.id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-medium text-[#0A0B0D] hover:bg-gold-bright"
                            >
                              {savingId === blog.id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                              Save Blog
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <PaginationBar
              page={blogsPage}
              totalItems={blogs.length}
              onPageChange={setBlogsPage}
            />
          </div>
        ) : null}
      </main>
      </div>

      {/* ENQUIRY DETAIL MODAL */}
      {selectedEnquiry ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          onClick={() => setSelectedEnquiry(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border border-line bg-[#101216] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium tracking-[0.12em] text-gold uppercase">
                    {selectedEnquiry.budget}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium capitalize",
                      selectedEnquiry.status === "new"
                        ? "bg-gold/15 text-gold"
                        : selectedEnquiry.status === "contacted"
                          ? "bg-[#121C17] text-[#9ECDB5]"
                          : "bg-[#191C22] text-muted",
                    )}
                  >
                    {selectedEnquiry.status}
                  </span>
                </div>
                <h2
                  id="enquiry-modal-title"
                  className="mt-3 font-display text-2xl font-light text-ink sm:text-3xl"
                >
                  {selectedEnquiry.full_name}
                </h2>
                <p className="mt-1 text-sm text-dim">
                  Received {new Date(selectedEnquiry.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close modal"
                className="rounded-full border border-line p-2 text-dim transition-colors hover:border-gold/50 hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Email</p>
                <a
                  href={`mailto:${selectedEnquiry.email}`}
                  className="mt-1.5 inline-flex items-center gap-2 break-all text-base text-ink hover:text-gold"
                >
                  <Mail className="size-4 shrink-0 text-gold" />
                  {selectedEnquiry.email}
                </a>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Phone</p>
                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-base text-ink hover:text-gold"
                >
                  <Phone className="size-4 shrink-0 text-gold" />
                  {selectedEnquiry.phone}
                </a>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Requested Service</p>
                <p className="mt-1.5 text-base font-medium text-soft">{selectedEnquiry.service}</p>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Enquiry ID</p>
                <p className="mt-1.5 break-all font-mono text-sm text-muted">
                  {selectedEnquiry.id}
                </p>
              </div>
              <div className="rounded-[5px] border border-gold/30 bg-[#0B0D10] p-4 sm:col-span-2">
                <p className="text-xs tracking-[0.14em] text-gold uppercase">
                  Plan &amp; Payment Selection
                </p>
                <p className="mt-1.5 text-base font-medium text-ink">
                  {selectedEnquiry.budget || "No specific plan selected (Custom enquiry)"}
                </p>
                {(() => {
                  const matchedPayment = payments.find(
                    (p) =>
                      (selectedEnquiry.budget &&
                        p.reference_id &&
                        selectedEnquiry.budget.includes(p.reference_id)) ||
                      (p.client_email.toLowerCase() === selectedEnquiry.email.toLowerCase() &&
                        p.client_phone === selectedEnquiry.phone),
                  );
                  if (!matchedPayment) return null;
                  return (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line/60 pt-2.5 text-sm">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium uppercase",
                          matchedPayment.status === "paid"
                            ? "bg-[#121C17] text-[#9ECDB5]"
                            : matchedPayment.status === "pending"
                              ? "bg-gold/10 text-gold"
                              : "bg-[#1B1211] text-[#E0A79F]",
                        )}
                      >
                        {matchedPayment.status} · ₹
                        {matchedPayment.amount_inr.toLocaleString("en-IN")}
                      </span>
                      {matchedPayment.reference_id ? (
                        <span className="font-mono text-xs text-muted">
                          Ref: {matchedPayment.reference_id}
                        </span>
                      ) : null}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs tracking-[0.14em] text-dim uppercase">
                Client Message / Project Details
              </p>
              <div className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-[5px] border border-line bg-[#0B0D10] p-4 text-base leading-relaxed text-ink">
                {selectedEnquiry.description}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={selectedEnquiry.status}
                  disabled={savingId === selectedEnquiry.id}
                  onChange={(e) => {
                    const nextStatus = e.target.value as EnquiryStatus;
                    if (nextStatus === selectedEnquiry.status) return;
                    requestConfirm({
                      title: "Update Enquiry Status?",
                      description: `Change status for ${selectedEnquiry.full_name} from "${selectedEnquiry.status}" to "${nextStatus}"?`,
                      confirmLabel: "Update Status",
                      onConfirm: () => updateEnquiryStatus(selectedEnquiry.id, nextStatus),
                    });
                  }}
                  className="field min-w-[160px] py-2 text-base"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
                <a
                  href={`https://wa.me/${selectedEnquiry.phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                    `Hi ${selectedEnquiry.full_name}, thanks for reaching out to Lush Software Development regarding ${selectedEnquiry.service}.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-[#0A0B0D] transition-colors hover:bg-gold-bright"
                >
                  <MessageCircle className="size-4" />
                  Reply on WhatsApp
                </a>
              </div>

              <button
                type="button"
                onClick={() =>
                  requestConfirm({
                    title: "Delete Enquiry?",
                    description: `Permanently delete enquiry from ${selectedEnquiry.full_name} (${selectedEnquiry.email})? This cannot be undone.`,
                    confirmLabel: "Delete Enquiry",
                    tone: "danger",
                    onConfirm: () => deleteEnquiry(selectedEnquiry.id),
                  })
                }
                disabled={savingId === selectedEnquiry.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-[#6E4340] hover:text-[#E0A79F]"
              >
                <Trash2 className="size-4" />
                Delete Enquiry
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* PAYMENT DETAIL MODAL */}
      {selectedPayment ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          onClick={() => setSelectedPayment(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border border-line bg-[#101216] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <span
                  className={cn(
                    "inline-block rounded-full px-3 py-1 text-xs font-medium tracking-[0.12em] uppercase",
                    selectedPayment.status === "paid"
                      ? "bg-[#121C17] text-[#9ECDB5]"
                      : selectedPayment.status === "pending"
                        ? "bg-gold/10 text-gold"
                        : "bg-[#1B1211] text-[#E0A79F]",
                  )}
                >
                  {selectedPayment.status} · ₹{selectedPayment.amount_inr.toLocaleString("en-IN")}
                </span>
                <h2
                  id="payment-modal-title"
                  className="mt-3 font-display text-2xl font-light text-ink sm:text-3xl"
                >
                  {selectedPayment.client_name}
                </h2>
                <p className="mt-1 text-sm text-dim">
                  {new Date(selectedPayment.paid_at || selectedPayment.created_at).toLocaleString(
                    "en-IN",
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close modal"
                className="rounded-full border border-line p-2 text-dim transition-colors hover:border-gold/50 hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Email</p>
                <a
                  href={`mailto:${selectedPayment.client_email}`}
                  className="mt-1.5 inline-flex items-center gap-2 break-all text-base text-ink hover:text-gold"
                >
                  <Mail className="size-4 shrink-0 text-gold" />
                  {selectedPayment.client_email}
                </a>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Phone</p>
                <a
                  href={`tel:${selectedPayment.client_phone}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-base text-ink hover:text-gold"
                >
                  <Phone className="size-4 shrink-0 text-gold" />
                  {selectedPayment.client_phone}
                </a>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Project / Plan</p>
                <p className="mt-1.5 text-base font-medium text-soft">
                  {selectedPayment.project_title}
                </p>
              </div>
              <div className="rounded-[5px] border border-line/70 bg-[#0B0D10] p-4">
                <p className="text-xs tracking-[0.14em] text-dim uppercase">Provider & Reference</p>
                <p className="mt-1.5 break-all font-mono text-sm text-gold">
                  {selectedPayment.reference_id || "—"} ({selectedPayment.provider})
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <a
                href={`https://wa.me/${selectedPayment.client_phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                  `Hi ${selectedPayment.client_name}, regarding your ${selectedPayment.project_title} (${selectedPayment.status.toUpperCase()}) with Lush Software Development.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-[#0A0B0D] transition-colors hover:bg-gold-bright"
              >
                <MessageCircle className="size-4" />
                Message on WhatsApp
              </a>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: "Delete Payment Record?",
                      description: `Permanently delete payment record for ${selectedPayment.client_name} (₹${selectedPayment.amount_inr})? This cannot be undone.`,
                      confirmLabel: "Delete Payment",
                      tone: "danger",
                      onConfirm: () => deletePayment(selectedPayment.id),
                    })
                  }
                  disabled={savingId === selectedPayment.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-[#6E4340] hover:text-[#E0A79F] disabled:opacity-50"
                >
                  <Trash2 className="size-4" />
                  Delete Payment
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-full border border-line px-5 py-2.5 text-sm text-soft hover:border-gold/50 hover:text-ink"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ADMIN ACTION CONFIRMATION MODAL */}
      {confirmModal ? (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
          onClick={() => {
            if (!confirmBusy) setConfirmModal(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-[8px] border border-line bg-[#141414] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border",
                  confirmModal.tone === "danger"
                    ? "border-[#6E4340] bg-[#1E1414] text-[#E0A79F]"
                    : "border-gold/40 bg-gold/10 text-gold",
                )}
              >
                <AlertTriangle className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  id="admin-confirm-title"
                  className="font-display text-xl text-ink"
                >
                  {confirmModal.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-soft">
                  {confirmModal.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                disabled={confirmBusy}
                className="rounded-full border border-line px-5 py-2 text-sm text-soft transition-colors hover:border-gold/50 hover:text-ink disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={confirmBusy}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors disabled:opacity-50",
                  confirmModal.tone === "danger"
                    ? "border border-[#8B4D49] bg-[#3B1E1D] text-[#F4C4BD] hover:bg-[#4E2725]"
                    : "bg-gold text-[#0A0B0D] hover:bg-gold-bright",
                )}
              >
                {confirmBusy ? <Loader2 className="size-4 animate-spin" /> : null}
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
