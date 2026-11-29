"use client";

import { FormError, TextField } from "@/components/fields";
import { useFormSubmit } from "@/lib/use-form-submit";
import { resetPassword } from "../actions";

export function ResetPasswordForm() {
  const { result, pending, onSubmit } = useFormSubmit(resetPassword);
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-5">Set new password</h1>
      <FormError message={result?.error} />
      <TextField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
      />
      <TextField
        name="confirmPassword"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        className="mb-5"
      />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
