import { supabaseClient } from "@/lib/supabase/client";
import { generatePasswordResetToken } from "@/lib/auth";

export type ForgotPasswordResponse = {
  success: boolean;
  error?: string;
  resetUrl?: string;
};

const RESET_EMAIL_COOLDOWN_MS = 60 * 1000;
const RATE_LIMIT_KEY_PREFIX = "pwd_reset_last_request_";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getRateLimitKey(email: string): string {
  return `${RATE_LIMIT_KEY_PREFIX}${email.toLowerCase().trim()}`;
}

function isRateLimited(email: string): boolean {
  if (typeof window === "undefined") return false;
  const key = getRateLimitKey(email);
  const last = window.localStorage.getItem(key);
  if (!last) return false;
  const lastTs = Number(last);
  if (!Number.isFinite(lastTs)) return false;
  return Date.now() - lastTs < RESET_EMAIL_COOLDOWN_MS;
}

function markRateLimit(email: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(getRateLimitKey(email), String(Date.now()));
}

export async function sendResetPasswordEmail(email: string): Promise<ForgotPasswordResponse> {
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail) {
    return { success: false, error: "Email is required." };
  }

  if (!isValidEmail(normalizedEmail)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (isRateLimited(normalizedEmail)) {
    return {
      success: false,
      error: "Too many requests. Please wait a minute before trying again.",
    };
  }

  try {
    // TODO: Integrate CAPTCHA validation before sending reset emails.
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
    const redirectTo = `${siteUrl}/reset-password`;

    const { error } = await supabaseClient.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo,
    });

    // Fallback for this project's current custom auth users table.
    // If Auth email delivery fails/misconfigured, we still provide a working reset flow.
    if (error) {
      const tokenResult = await generatePasswordResetToken(normalizedEmail);
      if (!tokenResult.success || !tokenResult.token) {
        if (error.message.toLowerCase().includes("network")) {
          return {
            success: false,
            error: "Network error. Please check your internet connection and try again.",
          };
        }
        return { success: false, error: tokenResult.error || error.message };
      }

      markRateLimit(normalizedEmail);
      return {
        success: true,
        resetUrl: `${redirectTo}?token=${encodeURIComponent(tokenResult.token)}`,
      };
    }

    markRateLimit(normalizedEmail);
    return { success: true };
  } catch {
    return {
      success: false,
      error: "Something went wrong while sending reset email. Please try again.",
    };
  }
}
