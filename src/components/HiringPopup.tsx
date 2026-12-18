"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

const HIRING_WHATSAPP_URL =
  "https://wa.me/919718039346?text=" +
  encodeURIComponent(
    "Hi! I saw the Business Development Executive hiring banner on Lush Software Development's website and would like to apply.",
  );

const STORAGE_KEY = "lush_hiring_popup_dismissed";
const SHOW_DELAY_MS = 2500;

export function HiringPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    if (isAdminRoute) return;

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleClose() {
    setOpen(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
  }

  if (!open || isAdminRoute) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="We are hiring — Business Development Executive"
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-300"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-[460px] overflow-hidden rounded-xl border border-gold/40 bg-[#0A0B0E] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:max-w-[500px]"
      >
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            handleClose();
          }}
          aria-label="Close hiring banner"
          className="absolute top-2.5 right-2.5 z-10 grid size-9 place-items-center rounded-full border border-white/25 bg-black/80 text-white shadow-lg backdrop-blur-sm transition-colors hover:border-gold hover:bg-gold hover:text-[#08090B]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <a
          href={HIRING_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClose}
          aria-label="Apply via WhatsApp on +91 97180 39346"
          className="block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <img
            src="/images/hiring-popup.jpg"
            alt="Lush Software Development is hiring Female Business Development Executive — click to apply on WhatsApp"
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            className="block max-h-[85vh] w-full object-contain"
          />
        </a>
      </div>
    </div>
  );
}
