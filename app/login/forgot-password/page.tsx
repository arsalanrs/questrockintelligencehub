"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/login/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setMessage(
        "If an account exists for that email, we sent a reset link. Check your inbox and spam folder."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-beige px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="flex items-center justify-center rounded-[10px] bg-white p-2 shadow-[0_1px_3px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06]">
            <Image
              src="/logo-questrock-112023.webp"
              alt="Questrock"
              width={300}
              height={78}
              priority
              className="h-8 w-auto max-w-[160px] object-contain"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-card)] bg-white px-8 py-9 shadow-[0_4px_24px_rgba(26,60,46,0.07)]">
          <h1 className="font-display text-2xl font-medium text-[var(--text-dark)] text-center mb-1">
            Reset password
          </h1>
          <p className="text-sm text-[var(--text-muted)] text-center mb-8">
            Enter your QuestRock email and we&apos;ll send a reset link.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-cream px-4 py-2.5 text-sm text-text-dark"
                required
              />
            </div>
            {error && (
              <p className="text-sm text-red-800 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            {message && (
              <p className="text-sm text-[var(--green)] bg-[var(--green)]/5 border border-[var(--green)]/20 rounded-lg px-3 py-2">
                {message}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-[var(--green)] text-white font-medium py-3 text-sm hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {pending ? "Sending…" : "Send reset link"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            <Link href="/login" className="text-[var(--green)] hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
