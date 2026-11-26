"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      router.replace("/");
      router.refresh();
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
            Choose a new password
          </h1>
          <p className="text-sm text-[var(--text-muted)] text-center mb-8">
            Set a new password for your Intelligence Hub account.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5"
              >
                New password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-cream px-4 py-2.5 text-sm text-text-dark"
                required
                minLength={8}
              />
            </div>
            <div>
              <label
                htmlFor="confirm"
                className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-cream px-4 py-2.5 text-sm text-text-dark"
                required
                minLength={8}
              />
            </div>
            {error && (
              <p className="text-sm text-red-800 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-[var(--green)] text-white font-medium py-3 text-sm hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {pending ? "Saving…" : "Update password"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Link expired?{" "}
            <Link href="/login/forgot-password" className="text-[var(--green)] hover:underline">
              Request a new one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
