"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { AdminNotificationItem } from "@/lib/types";
import { cn } from "@/utils/cn";

type Filter = "all" | "unread" | "read" | "archived";

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function emailBadge(item: AdminNotificationItem) {
  switch (item.email_status) {
    case "sent":
      return {
        label: item.email_provider ? `Email sent (${item.email_provider})` : "Email sent",
        className: "border-[#3F6353] bg-[#121C17] text-[#9ECDB5]",
      };
    case "failed":
      return {
        label: `Email failed (${item.email_attempts})`,
        className: "border-[#6E4340] bg-[#1B1211] text-[#E0A79F]",
      };
    case "unknown":
      return {
        label: "Email timeout (check inbox)",
        className: "border-[#7A6232] bg-[#1E1A11] text-[#E6C885]",
      };
    case "skipped":
      return {
        label: "Email skipped",
        className: "border-line bg-[#15181D] text-dim",
      };
    default:
      return {
        label: "Email pending",
        className: "border-line bg-[#15181D] text-soft",
      };
  }
}

export function NotificationsPageClient({ userEmail }: { userEmail: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState<AdminNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminNotificationItem | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const loadNotifications = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/admin/notifications?limit=100&filter=${encodeURIComponent(filter)}`,
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => null)) as {
          notifications?: AdminNotificationItem[];
          unreadCount?: number;
          error?: string;
        } | null;

        if (!res.ok) {
          throw new Error(data?.error || "Failed to load notifications.");
        }
        setItems(data?.notifications ?? []);
        setUnreadCount(Number(data?.unreadCount ?? 0));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load notifications.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadNotifications(true);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  const updateNotification = async (
    id: string,
    payload: { is_read?: boolean; is_archived?: boolean },
    successMsg: string,
  ) => {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = (await res.json().catch(() => null)) as {
        unreadCount?: number;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(data?.error || "Failed to update notification.");
      if (typeof data?.unreadCount === "number") setUnreadCount(data.unreadCount);
      await loadNotifications(true);
      notify(successMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const markAllRead = async () => {
    setBusyAction("mark_all");
    setError("");
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      if (!res.ok) throw new Error("Failed to mark all notifications as read.");
      setUnreadCount(0);
      await loadNotifications(true);
      notify("All notifications marked as read.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyAction(null);
    }
  };

  const retryFailed = async () => {
    setBusyAction("retry");
    setError("");
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "retry_failed" }),
      });
      const data = (await res.json().catch(() => null)) as {
        summary?: { attempted: number; sent: number; failed: number; skipped: number };
        error?: string;
      } | null;
      if (!res.ok) throw new Error(data?.error || "Retry failed.");
      await loadNotifications(true);
      const s = data?.summary;
      notify(
        s
          ? `Retry complete: ${s.sent} sent, ${s.failed} failed, ${s.skipped} skipped (${s.attempted} checked).`
          : "Retry completed.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed.");
    } finally {
      setBusyAction(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/notifications?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
      );
      const data = (await res.json().catch(() => null)) as {
        unreadCount?: number;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(data?.error || "Failed to delete notification.");
      if (typeof data?.unreadCount === "number") setUnreadCount(data.unreadCount);
      setDeleteTarget(null);
      await loadNotifications(true);
      notify("Notification deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unread", label: `Unread (${unreadCount})` },
    { id: "read", label: "Read" },
    { id: "archived", label: "Archived" },
  ];

  return (
    <div className="min-h-screen bg-[#08090B] text-ink">
      <header className="border-b border-line bg-[#0C0E11]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-soft transition-colors hover:border-gold/50 hover:text-gold"
            >
              <ArrowLeft className="size-4" />
              Back to Admin
            </Link>
            <div>
              <h1 className="font-display text-xl font-light text-ink sm:text-2xl">
                Notifications
              </h1>
              <p className="text-xs text-dim">{userEmail}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={retryFailed}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs text-soft transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
            >
              <RefreshCw className={cn("size-3.5", busyAction === "retry" && "animate-spin")} />
              Retry failed emails
            </button>
            <button
              type="button"
              onClick={markAllRead}
              disabled={busyAction !== null || unreadCount === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold/20 disabled:opacity-40"
            >
              <CheckCheck className="size-3.5" />
              Mark all as read
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {toast ? (
          <div className="mb-5 flex items-center gap-2 rounded-[4px] border border-[#3F6353] bg-[#121C17] px-4 py-3 text-sm text-[#9ECDB5]">
            <Check className="size-4 shrink-0" />
            {toast}
          </div>
        ) : null}

        {error ? (
          <div className="mb-5 rounded-[4px] border border-[#6E4340] bg-[#1B1211] px-4 py-3 text-sm text-[#E0A79F]">
            {error}
          </div>
        ) : null}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm transition-colors",
                  filter === f.id
                    ? "border-gold bg-gold text-[#0A0B0D] font-medium"
                    : "border-line bg-[#101216] text-soft hover:border-gold/50 hover:text-gold",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => loadNotifications()}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold"
          >
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-[6px] border border-line bg-[#0F1216] py-16 text-sm text-dim">
            <Loader2 className="size-4 animate-spin text-gold" />
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[6px] border border-line bg-[#0F1216] px-6 py-16 text-center">
            <Bell className="mx-auto mb-3 size-7 text-dim" />
            <p className="text-base font-medium text-ink">No notifications found</p>
            <p className="mt-1 text-sm text-muted">
              {filter === "unread"
                ? "You have read all incoming notifications."
                : filter === "archived"
                  ? "No archived notifications yet."
                  : "New contact form enquiries will appear here automatically."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const badge = emailBadge(item);
              const isBusy = busyId === item.id;
              return (
                <article
                  key={item.id}
                  className={cn(
                    "rounded-[6px] border p-4 transition-colors sm:p-5",
                    !item.is_read && !item.is_archived
                      ? "border-gold/40 bg-gold/[0.04]"
                      : "border-line bg-[#0F1216]",
                  )}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.is_read && !item.is_archived ? (
                          <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
                        ) : null}
                        <h2
                          className={cn(
                            "text-base",
                            !item.is_read ? "font-medium text-ink" : "text-soft",
                          )}
                        >
                          {item.title}
                        </h2>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px]",
                            badge.className,
                          )}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {item.message}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dim">
                        <span>{formatDateTime(item.created_at)} IST</span>
                        <span className="font-mono uppercase">{item.type}</span>
                        {item.email_error ? (
                          <span className="text-[#E0A79F]">Error: {item.email_error}</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      {item.type === "enquiry" ? (
                        <Link
                          href={`/admin?enquiryId=${encodeURIComponent(item.reference_id)}`}
                          onClick={() => {
                            if (!item.is_read) {
                              fetch("/api/admin/notifications", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: item.id, is_read: true }),
                              }).catch(() => {});
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/20"
                        >
                          Open Enquiry
                          <ExternalLink className="size-3.5" />
                        </Link>
                      ) : null}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateNotification(
                            item.id,
                            { is_read: !item.is_read },
                            item.is_read ? "Marked as unread." : "Marked as read.",
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold disabled:opacity-50"
                      >
                        {item.is_read ? (
                          <>
                            <Mail className="size-3.5" />
                            Mark unread
                          </>
                        ) : (
                          <>
                            <MailOpen className="size-3.5" />
                            Mark read
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateNotification(
                            item.id,
                            { is_archived: !item.is_archived },
                            item.is_archived ? "Notification restored." : "Notification archived.",
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-soft hover:border-gold/50 hover:text-gold disabled:opacity-50"
                      >
                        {item.is_archived ? (
                          <>
                            <ArchiveRestore className="size-3.5" />
                            Restore
                          </>
                        ) : (
                          <>
                            <Archive className="size-3.5" />
                            Archive
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:border-[#6E4340] hover:text-[#E0A79F] disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {deleteTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-[6px] border border-line bg-[#0F1216] p-6">
            <h3 className="font-display text-xl font-light text-ink">
              Delete notification?
            </h3>
            <p className="mt-2 text-sm text-muted">
              This will permanently remove &ldquo;{deleteTarget.title}&rdquo;. The
              original contact enquiry will stay safe in your database.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={busyId !== null}
                className="rounded-full border border-line px-4 py-2 text-sm text-soft hover:border-gold/50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busyId !== null}
                className="rounded-full border border-[#6E4340] bg-[#3A1E1C] px-4 py-2 text-sm font-medium text-[#F2B8B1] hover:bg-[#4B2623] disabled:opacity-50"
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
