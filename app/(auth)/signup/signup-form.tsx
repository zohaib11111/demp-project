"use client";

import Link from "next/link";
import { FormError, TextField } from "@/components/fields";
import { useFormSubmit } from "@/lib/use-form-submit";
import { signup } from "../actions";

export function SignupForm() {
  const { result, pending, onSubmit } = useFormSubmit(signup);
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-5">Sign up</h1>
      <FormError message={result?.error} />
      <TextField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
      />
      <TextField
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        className="mb-5"
      />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Signing up..." : "Sign up"}
      </button>
      <p className="muted mt-5 border-t border-gray-200 pt-4 text-center">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </form>
  );
}
