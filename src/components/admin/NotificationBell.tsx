"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ExternalLink, Loader2 } from "lucide-react";
import type { AdminNotificationItem } from "@/lib/types";
import { cn } from "@/utils/cn";

function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function NotificationBell({
  onOpenEnquiry,
  refreshKey,
}: {
  onOpenEnquiry?: (enquiryId: string) => void;
  refreshKey?: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyAll, setBusyAll] = useState(false);
  const [items, setItems] = useState<AdminNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications?limit=8&filter=all", {
        cache: "no-store",
      });
      if (!res.ok) {
        if (res.status === 500) {
          setError("Notifications table not ready yet.");
        }
        return;
      }
      const data = (await res.json()) as {
        notifications?: AdminNotificationItem[];
        unreadCount?: number;
      };
      setItems(data.notifications ?? []);
      setUnreadCount(Number(data.unreadCount ?? 0));
      setError("");
    } catch {
      if (!silent) setError("Could not load notifications.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications(false);
  }, [loadNotifications, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadNotifications(true);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleMarkAllRead = async () => {
    if (busyAll || unreadCount === 0) return;
    setBusyAll(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      if (!res.ok) return;
      setItems((prev) => prev.map((item) => ({ ...item, is_read: true })));
      setUnreadCount(0);
    } finally {
      setBusyAll(false);
    }
  };

  const handleItemClick = async (item: AdminNotificationItem) => {
    setOpen(false);
    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, is_read: true }),
      }).catch(() => {});
    }

    if (item.type === "enquiry") {
      if (onOpenEnquiry) {
        onOpenEnquiry(item.reference_id);
      } else {
        router.push(`/admin?enquiryId=${encodeURIComponent(item.reference_id)}`);
      }
    } else {
      router.push("/admin/notifications");
    }
  };

  const badgeLabel = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications(true);
        }}
        aria-label={`Notifications (${unreadCount} unread)`}
        title="Notifications"
        className="relative inline-flex items-center justify-center rounded-full border border-line bg-[#101216] p-2.5 text-soft transition-colors hover:border-gold/50 hover:text-gold"
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold leading-[18px] text-[#0A0B0D]">
            {badgeLabel}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[340px] max-w-[92vw] overflow-hidden rounded-[6px] border border-line bg-[#0F1216] shadow-2xl">
          <div className="flex items-center justify-between border-b border-line bg-[#0C0E11] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink">Notifications</p>
              <p className="text-xs text-dim">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={busyAll}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-soft transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-dim">
                <Loader2 className="size-4 animate-spin text-gold" />
                Loading...
              </div>
            ) : error ? (
              <div className="px-4 py-8 text-center text-xs text-[#E0A79F]">{error}</div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell className="mx-auto mb-2 size-5 text-dim" />
                <p className="text-sm text-soft">No notifications yet</p>
                <p className="mt-1 text-xs text-dim">
                  New contact enquiries will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#151920]",
                        !item.is_read ? "bg-gold/[0.06]" : "",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          !item.is_read ? "bg-gold" : "bg-[#2C313A]",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              "truncate text-sm",
                              !item.is_read ? "font-medium text-ink" : "text-soft",
                            )}
                          >
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-dim">
                            {formatRelativeTime(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                          {item.message}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-line bg-[#0C0E11] px-4 py-2.5 text-center">
            <Link
              href="/admin/notifications"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline"
            >
              View all notifications
              <ExternalLink className="size-3" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
