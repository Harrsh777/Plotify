import { supabaseClient } from "@/lib/supabase/client";

export type ResetPasswordResponse = {
  success: boolean;
  error?: string;
};

export async function ensureRecoverySession(): Promise<ResetPasswordResponse> {
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      return { success: false, error: error.message };
    }

    if (data.session) {
      return { success: true };
    }

    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const type = url.searchParams.get("type");

    if (code && type === "recovery") {
      const { error: exchangeError } = await supabaseClient.auth.exchangeCodeForSession(code);
      if (exchangeError) {
        return {
          success: false,
          error: "Invalid or expired reset link. Please request a new one.",
        };
      }
      return { success: true };
    }

    return {
      success: false,
      error: "Invalid or expired reset link. Please request a new one.",
    };
  } catch {
    return {
      success: false,
      error: "Unable to validate reset link. Please try again.",
    };
  }
}

export async function updateUserPassword(password: string): Promise<ResetPasswordResponse> {
  try {
    const { error } = await supabaseClient.auth.updateUser({ password });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("session")) {
        return {
          success: false,
          error: "Your reset session is missing or expired. Please request a new reset email.",
        };
      }
      if (message.includes("weak") || message.includes("password")) {
        return {
          success: false,
          error: "Password is too weak. Use at least 6 characters with a stronger combination.",
        };
      }
      if (message.includes("network")) {
        return {
          success: false,
          error: "Network error. Please check your internet and try again.",
        };
      }
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Failed to update password. Please try again.",
    };
  }
}
