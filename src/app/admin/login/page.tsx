"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;

      if (!res.ok) {
        setError(data?.error || "Invalid admin credentials.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08090B] px-4 py-12 text-ink">
      <div className="w-full max-w-md rounded-[4px] border border-line bg-[#101216] p-6 sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-dim uppercase transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-3.5" />
          Back to website
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
            <Lock className="size-4" />
          </span>
          <div>
            <p className="text-[10.5px] font-medium tracking-[0.2em] text-dim uppercase">
              Lush Studio
            </p>
            <h1 className="font-display text-2xl font-light text-ink">Admin Dashboard</h1>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 rounded-[3px] border border-[#6E4340] bg-[#1B1211] p-3 text-xs text-[#E0A79F]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-soft/75 uppercase"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="info@lushsoftwaredevelopment.com"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-soft/75 uppercase"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-11"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition-colors hover:text-gold"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-[#0A0B0D] transition-colors hover:bg-gold-bright disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? "Signing in…" : "Sign in to Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
