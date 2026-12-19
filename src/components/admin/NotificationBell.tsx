"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellRing,
  CheckCheck,
  ExternalLink,
  Loader2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { AdminNotificationItem } from "@/lib/types";
import { cn } from "@/utils/cn";

const SOUND_STORAGE_KEY = "lush_admin_notify_sound";

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [
      { freq: 659.25, start: 0, duration: 0.14 },
      { freq: 880, start: 0.14, duration: 0.24 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.14, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore autoplay or Web Audio errors silently.
  }
}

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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [browserPermission, setBrowserPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const [toastItem, setToastItem] = useState<AdminNotificationItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const seenIdsRef = useRef<Set<string> | null>(null);
  const soundEnabledRef = useRef(true);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === "0") {
        setSoundEnabled(false);
        soundEnabledRef.current = false;
      }
    } catch {
      // Ignore storage restrictions.
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      setBrowserPermission(Notification.permission);
    } else {
      setBrowserPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((item: AdminNotificationItem) => {
    setToastItem(item);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastItem(null);
      toastTimerRef.current = null;
    }, 8000);
  }, []);

  const openNotificationTarget = useCallback(
    (item: AdminNotificationItem) => {
      if (item.type === "enquiry") {
        if (onOpenEnquiry) {
          onOpenEnquiry(item.reference_id);
        } else {
          router.push(`/admin?enquiryId=${encodeURIComponent(item.reference_id)}`);
        }
      } else {
        router.push("/admin/notifications");
      }
    },
    [onOpenEnquiry, router],
  );

  const alertNewNotifications = useCallback(
    (freshUnread: AdminNotificationItem[]) => {
      const latest = freshUnread[0];
      if (!latest) return;

      showToast(latest);

      if (soundEnabledRef.current) {
        playChime();
      }

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          const browserNote = new Notification(latest.title, {
            body: latest.message,
            icon: "/icon-192x192.png",
            tag: latest.id,
          });
          browserNote.onclick = () => {
            window.focus();
            browserNote.close();
            openNotificationTarget(latest);
          };
        } catch {
          // Ignore environments that disallow the Notification constructor.
        }
      }
    },
    [openNotificationTarget, showToast],
  );

  const loadNotifications = useCallback(
    async (silent = false) => {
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
        const nextItems = data.notifications ?? [];
        const nextUnread = Number(data.unreadCount ?? 0);

        if (seenIdsRef.current === null) {
          seenIdsRef.current = new Set(nextItems.map((n) => n.id));
        } else {
          const freshUnread = nextItems.filter(
            (n) => !n.is_read && !seenIdsRef.current!.has(n.id),
          );
          for (const n of nextItems) {
            seenIdsRef.current.add(n.id);
          }
          if (freshUnread.length > 0) {
            alertNewNotifications(freshUnread);
          }
        }

        setItems(nextItems);
        setUnreadCount(nextUnread);
        setError("");
      } catch {
        if (!silent) setError("Could not load notifications.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [alertNewNotifications],
  );

  useEffect(() => {
    loadNotifications(false);
  }, [loadNotifications, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadNotifications(true);
    }, 15000);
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

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEnabledRef.current = next;
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage restrictions.
    }
    if (next) playChime();
  };

  const enableBrowserNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await Notification.requestPermission();
      setBrowserPermission(result);
    } catch {
      // Ignore permission prompt errors.
    }
  };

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
    if (toastItem?.id === item.id) {
      setToastItem(null);
    }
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

    openNotificationTarget(item);
  };

  const badgeLabel = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <>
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
            <div className="border-b border-line bg-[#0C0E11] px-4 py-3">
              <div className="flex items-center justify-between">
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

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSound}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                    soundEnabled
                      ? "border-gold/40 bg-gold/10 text-gold"
                      : "border-line text-dim hover:border-gold/40 hover:text-soft",
                  )}
                >
                  {soundEnabled ? (
                    <Volume2 className="size-3" />
                  ) : (
                    <VolumeX className="size-3" />
                  )}
                  {soundEnabled ? "Sound on" : "Sound muted"}
                </button>

                {browserPermission === "default" ? (
                  <button
                    type="button"
                    onClick={enableBrowserNotifications}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] text-soft transition-colors hover:border-gold/50 hover:text-gold"
                  >
                    <BellRing className="size-3" />
                    Enable pop-ups
                  </button>
                ) : browserPermission === "granted" ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                    <BellRing className="size-3" />
                    Pop-ups on
                  </span>
                ) : null}
              </div>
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

      {toastItem ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-[90] w-[340px] max-w-[calc(100vw-2rem)] rounded-[6px] border border-gold/40 bg-[#0F1216] p-4 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
              <BellRing className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{toastItem.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                {toastItem.message}
              </p>
              <button
                type="button"
                onClick={() => handleItemClick(toastItem)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold hover:underline"
              >
                View enquiry
                <ExternalLink className="size-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setToastItem(null)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-dim transition-colors hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
