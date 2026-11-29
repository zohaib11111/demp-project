"use client";

import Link from "next/link";
import { FormError, TextField } from "@/components/fields";
import { useFormSubmit } from "@/lib/use-form-submit";
import { requestPasswordReset } from "../actions";

export function ForgotPasswordForm() {
  const { result, pending, onSubmit } = useFormSubmit(requestPasswordReset);

  if (result?.ok) {
    return (
      <div>
        <h1 className="mb-2">Check your email</h1>
        <p className="muted mb-5">
          If an account exists for that email, we sent a link to reset your password.
        </p>
        <Link href="/login" className="btn w-full">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-5">Forgot password</h1>
      <FormError message={result?.error} />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={result?.fieldErrors?.email}
        className="mb-5"
      />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Sending..." : "Send reset link"}
      </button>
      <p className="mt-5 border-t border-gray-200 pt-4 text-center">
        <Link href="/login">Back to log in</Link>
      </p>
    </form>
  );
}
