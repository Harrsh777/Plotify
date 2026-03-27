"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { sendResetPasswordEmail } from "@/lib/auth/forgotPassword";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [instantResetUrl, setInstantResetUrl] = useState<string | null>(null);

  const emailLooksValid = useMemo(() => isValidEmail(email), [email]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setInstantResetUrl(null);

    if (!emailLooksValid) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    const result = await sendResetPasswordEmail(email);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error ?? "Unable to send reset email.");
      return;
    }

    setSuccess(true);
    if (result.resetUrl) {
      setInstantResetUrl(result.resetUrl);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-100 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Forgot Password</h1>
        <p className="text-sm text-slate-600 mt-2">
          Enter your email and we will send you a secure password reset link.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm px-3 py-2">
              {error}
            </p>
          )}

          {success && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm px-3 py-2 space-y-2">
              <p>Check your email for a password reset link.</p>
              {instantResetUrl && (
                <p>
                  Email service fallback:{" "}
                  <Link href={instantResetUrl} className="font-medium underline">
                    Reset password now
                  </Link>
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-blue-600 text-white font-medium py-2.5 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="text-sm text-slate-600 mt-5 text-center">
          Back to sign in?{" "}
          <Link href="/?login=true" className="text-blue-600 hover:text-blue-700 font-medium">
            Open Login
          </Link>
        </p>
      </section>
    </main>
  );
}
