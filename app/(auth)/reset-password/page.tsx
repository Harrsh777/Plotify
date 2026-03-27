"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ensureRecoverySession, updateUserPassword } from "@/lib/auth/resetPassword";
import { resetPasswordWithToken } from "@/lib/auth";

function getStrengthLabel(password: string): string {
  if (password.length === 0) return "Very weak";
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return "Weak";
  if (score <= 3) return "Medium";
  return "Strong";
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const passwordStrength = useMemo(() => getStrengthLabel(password), [password]);
  const passwordMinLengthOk = password.length >= 6;
  const passwordsMatch = password === confirmPassword;

  useEffect(() => {
    const validateLink = async () => {
      // Custom-token reset flow for current custom auth implementation.
      if (token) {
        setIsCheckingSession(false);
        return;
      }
      const result = await ensureRecoverySession();
      if (!result.success) {
        setSessionError(result.error ?? "Reset link is invalid or expired.");
      }
      setIsCheckingSession(false);
    };

    void validateLink();
  }, [token]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (!passwordMinLengthOk) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    const result = token
      ? await resetPasswordWithToken(token, password)
      : await updateUserPassword(password);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error ?? "Unable to reset password.");
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/?login=true");
    }, 1200);
  };

  if (isCheckingSession) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="rounded-xl bg-white px-5 py-4 shadow border border-slate-100 text-slate-700">
          Verifying reset link...
        </div>
      </main>
    );
  }

  if (sessionError) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <section className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-100 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm px-3 py-2">
            {sessionError}
          </p>
          <div className="mt-5 flex gap-3">
            <Link
              href="/forgot-password"
              className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Request New Link
            </Link>
            <Link
              href="/?login=true"
              className="rounded-lg border border-slate-300 text-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Go to Login
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-100 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Set New Password</h1>
        <p className="text-sm text-slate-600 mt-2">Use a strong password to protect your account.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              New password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-slate-500">Minimum 6 characters</p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <p className="text-xs text-slate-600">
            Password strength:{" "}
            <span className="font-semibold">{passwordStrength}</span>
          </p>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm px-3 py-2">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm px-3 py-2">
              Password reset successful. Redirecting to login...
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-blue-600 text-white font-medium py-2.5 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </main>
  );
}
