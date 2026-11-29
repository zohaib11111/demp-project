"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { emailSchema } from "@/lib/validation";
import { GENERIC_ERROR, formString, toFieldErrors, type ActionResult } from "@/lib/form";

const passwordSchema = z.string().min(8, "Password must be at least 8 characters.");

export async function signup(formData: FormData): Promise<ActionResult> {
  const input = {
    email: formString(formData, "email"),
    password: formString(formData, "password"),
    confirmPassword: formString(formData, "confirmPassword"),
  };

  const parsed = z.object({ email: emailSchema, password: passwordSchema }).safeParse(input);
  const fieldErrors = parsed.success ? {} : toFieldErrors(parsed.error);
  if (!input.confirmPassword) {
    fieldErrors.confirmPassword = "Confirm your password.";
  } else if (input.password !== input.confirmPassword) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }
  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { ok: false, fieldErrors: { email: "An account with this email already exists." } };
    }
    if (error.code === "weak_password") {
      return { ok: false, fieldErrors: { password: "Choose a stronger password." } };
    }
    if (error.status === 429) {
      return { ok: false, error: "Too many attempts. Please wait a minute and try again." };
    }
    return { ok: false, error: GENERIC_ERROR };
  }

  // When email confirmation is on, Supabase returns no session (and no error
  // for an existing email). This project expects confirmation to be off.
  if (!data.session) {
    return {
      ok: false,
      error: "Account created, but email confirmation is required. Confirm your email, then log in.",
    };
  }

  redirect("/app");
}

export async function login(formData: FormData): Promise<ActionResult> {
  const parsed = z
    .object({
      email: emailSchema,
      password: z.string().min(1, "Password is required."),
    })
    .safeParse({
      email: formString(formData, "email"),
      password: formString(formData, "password"),
    });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.code === "invalid_credentials") {
      return { ok: false, error: "Incorrect email or password." };
    }
    if (error.code === "email_not_confirmed") {
      return { ok: false, error: "Please confirm your email before logging in." };
    }
    if (error.status === 429) {
      return { ok: false, error: "Too many attempts. Please wait a minute and try again." };
    }
    return { ok: false, error: GENERIC_ERROR };
  }

  redirect("/app");
}

export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const parsed = z.object({ email: emailSchema }).safeParse({
    email: formString(formData, "email"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const headerList = await headers();
  const origin =
    headerList.get("origin") ??
    `${headerList.get("x-forwarded-proto") ?? "http"}://${headerList.get("host")}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    if (error.status === 429) {
      return { ok: false, error: "Too many requests. Please wait a minute and try again." };
    }
    return { ok: false, error: GENERIC_ERROR };
  }
  return { ok: true };
}

export async function resetPassword(formData: FormData): Promise<ActionResult> {
  const password = formString(formData, "password");
  const confirmPassword = formString(formData, "confirmPassword");
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) {
    return { ok: false, fieldErrors: { password: parsed.error.issues[0].message } };
  }
  if (password !== confirmPassword) {
    return { ok: false, fieldErrors: { confirmPassword: "Passwords do not match." } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return { ok: false, fieldErrors: { password: "Choose a password you have not used before." } };
    }
    if (error.code === "weak_password") {
      return { ok: false, fieldErrors: { password: "Choose a stronger password." } };
    }
    return {
      ok: false,
      error: "Could not update your password. The reset link may have expired.",
    };
  }
  redirect("/app");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
