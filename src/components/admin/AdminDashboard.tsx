"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type {
  EnquiryItem,
  EnquiryStatus,
  PaymentItem,
  PricingPlanItem,
  ServiceItem,
} from "@/lib/types";
import { cn } from "@/utils/cn";

type Tab = "enquiries" | "payments" | "services" | "plans";

export function AdminDashboard({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("enquiries");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [plans, setPlans] = useState<PricingPlanItem[]>([]);

  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");

  // New service form
  const [newService, setNewService] = useState({
    number: "05",
    title: "",
    description: "",
    icon_key: "globe",
    form_value: "",
    discipline: "",
    sort_order: 5,
  });

  // New plan form
  const [newPlan, setNewPlan] = useState({
    number: "05",
    name: "",
    price_amount: "",
    price_display: "",
    price_note: "Starting price",
    featuresText: "",
    cta: "Get Started",
    form_value: "Website Development",
    tag: "",
    featured: false,
    allow_pay: true,
    allow_without_pay: true,
    sort_order: 5,
  });

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [enqRes, srvRes, plnRes] = await Promise.all([
        fetch("/api/admin/enquiries"),
        fetch("/api/admin/services"),
        fetch("/api/admin/plans"),
      ]);

      const [enqJson, srvJson, plnJson] = await Promise.all([
        enqRes.json(),
        srvRes.json(),
        plnRes.json(),
      ]);

      if (!enqRes.ok) throw new Error(enqJson.error || "Failed to load enquiries");
      if (!srvRes.ok) throw new Error(srvJson.error || "Failed to load services");
      if (!plnRes.ok) throw new Error(plnJson.error || "Failed to load plans");

      setEnquiries(enqJson.enquiries ?? []);
      setPayments(enqJson.payments ?? []);
      setServices(srvJson.services ?? []);
      setPlans(plnJson.plans ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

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
      notify("Enquiry deleted.");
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
      notify("Service updated on live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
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
      notify("Pricing plan updated on live site.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const createPlan = async (e: React.FormEvent) => {
    e.preventDefault();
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
        price_note: "Starting price",
        featuresText: "",
        cta: "Get Started",
        form_value: "Website Development",
        tag: "",
        featured: false,
        allow_pay: true,
        allow_without_pay: true,
        sort_order: plans.length + 2,
      });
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

  const filteredEnquiries = enquiries.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#08090B] text-ink">
      <header className="border-b border-line bg-[#0C0E11]">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] text-gold uppercase">
              Lush Software Development
            </p>
            <h1 className="font-display text-2xl font-light text-ink">Studio Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-dim">{userEmail}</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-soft transition-colors hover:border-gold/50 hover:text-gold"
            >
              View Live Site
              <ExternalLink className="size-3" />
            </Link>
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-soft transition-colors hover:border-gold/50 hover:text-gold"
            >
              <RefreshCw className={cn("size-3", loading && "animate-spin")} />
              Refresh
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-[#6E4340] hover:text-[#E0A79F]"
            >
              <LogOut className="size-3" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="shell py-8">
        {toast ? (
          <div className="mb-6 flex items-center gap-2 rounded-[3px] border border-[#3F6353] bg-[#121C17] px-4 py-3 text-xs text-[#9ECDB5]">
            <Check className="size-4" />
            {toast}
          </div>
        ) : null}

        {error ? (
          <div className="mb-6 rounded-[3px] border border-[#6E4340] bg-[#1B1211] px-4 py-3 text-xs text-[#E0A79F]">
            {error}
          </div>
        ) : null}

        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-line pb-4">
          {(
            [
              { id: "enquiries", label: `Enquiries (${enquiries.length})` },
              { id: "payments", label: `Payments (${payments.length})` },
              { id: "services", label: `Services (${services.length})` },
              { id: "plans", label: `Pricing Plans (${plans.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase transition-colors",
                tab === item.id
                  ? "bg-gold text-[#0A0B0D]"
                  : "border border-line bg-[#101216] text-soft hover:border-gold/40",
              )}
            >
              {item.label}
            </button>
          ))}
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
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="field max-w-[200px]"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="rounded-[3px] border border-line bg-[#101216] p-8 text-center text-sm text-dim">
                No enquiries found.
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredEnquiries.map((item) => {
                  const cleanPhone = item.phone.replace(/[^\d]/g, "");
                  const waReply = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hi ${item.full_name}, thanks for reaching out to Lush Software Development regarding ${item.service}.`,
                  )}`;

                  return (
                    <div
                      key={item.id}
                      className="rounded-[4px] border border-line bg-[#101216] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-medium text-ink">{item.full_name}</h3>
                            <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-gold uppercase">
                              {item.budget}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            {item.email} · {item.phone} ·{" "}
                            <span className="text-soft">{item.service}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={item.status}
                            disabled={savingId === item.id}
                            onChange={(e) =>
                              updateEnquiryStatus(item.id, e.target.value as EnquiryStatus)
                            }
                            className="field min-w-[140px] py-1.5 text-xs"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>

                          <a
                            href={waReply}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3 py-1.5 text-xs text-gold transition-colors hover:bg-gold hover:text-[#0A0B0D]"
                          >
                            <MessageCircle className="size-3.5" />
                            WhatsApp
                          </a>

                          <button
                            type="button"
                            onClick={() => deleteEnquiry(item.id)}
                            disabled={savingId === item.id}
                            aria-label="Delete enquiry"
                            className="rounded-full border border-line p-2 text-dim transition-colors hover:border-[#6E4340] hover:text-[#E0A79F]"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap rounded-[3px] border border-line/60 bg-[#0B0D10] p-3 text-sm text-soft">
                        {item.description}
                      </p>

                      <p className="mt-2 text-[11px] text-dim">
                        Received: {new Date(item.created_at).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* PAYMENTS TAB */}
        {!loading && tab === "payments" ? (
          <div className="space-y-4">
            {payments.length === 0 ? (
              <div className="rounded-[3px] border border-line bg-[#101216] p-8 text-center text-sm text-dim">
                No payments recorded yet.
              </div>
            ) : (
              payments.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-line bg-[#101216] p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-medium text-ink">{p.client_name}</h3>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase",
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
                    <p className="mt-1 text-xs text-muted">
                      {p.client_email} · {p.client_phone} ·{" "}
                      <span className="text-soft">{p.project_title}</span>
                    </p>
                    {p.reference_id ? (
                      <p className="mt-1 font-mono text-[11px] text-gold/80">
                        Ref: {p.reference_id} ({p.provider})
                      </p>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-dim">
                    {new Date(p.paid_at || p.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
              ))
            )}
          </div>
        ) : null}

        {/* SERVICES TAB */}
        {!loading && tab === "services" ? (
          <div className="space-y-8">
            <div className="grid gap-5">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-[4px] border border-line bg-[#101216] p-5"
                >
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
                    <div className="sm:col-span-2">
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
                    <div>
                      <label className="mb-1 block text-[10.5px] tracking-[0.14em] text-dim uppercase">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={service.sort_order}
                        onChange={(e) =>
                          setServices((prev) =>
                            prev.map((s) =>
                              s.id === service.id
                                ? { ...s, sort_order: Number(e.target.value) }
                                : s,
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
                                s.id === service.id ? { ...s, is_active: e.target.checked } : s,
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
                              s.id === service.id ? { ...s, description: e.target.value } : s,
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
                      onClick={() => deleteService(service.id)}
                      disabled={savingId === service.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F]"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => saveService(service)}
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
              ))}
            </div>

            <form
              onSubmit={createService}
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
          </div>
        ) : null}

        {/* PRICING PLANS TAB */}
        {!loading && tab === "plans" ? (
          <div className="space-y-8">
            <div className="grid gap-5">
              {plans.map((plan) => (
                <div key={plan.id} className="rounded-[4px] border border-line bg-[#101216] p-5">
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
                            prev.map((p) => (p.id === plan.id ? { ...p, name: e.target.value } : p)),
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
                                      val !== null ? `₹${val.toLocaleString("en-IN")}` : "Let's Talk",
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
                            prev.map((p) => (p.id === plan.id ? { ...p, cta: e.target.value } : p)),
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
                        Allow Without Pay (Free Enquiry)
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
                      onClick={() => deletePlan(plan.id)}
                      disabled={savingId === plan.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F]"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => savePlan(plan)}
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
              ))}
            </div>

            <form
              onSubmit={createPlan}
              className="rounded-[4px] border border-gold/30 bg-[#101216] p-5"
            >
              <h3 className="font-display text-xl font-light text-gold">Add New Pricing Plan</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  placeholder="Number (e.g. 05)"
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
          </div>
        ) : null}
      </main>
    </div>
  );
}
