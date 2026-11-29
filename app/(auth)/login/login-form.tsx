"use client";

import Link from "next/link";
import { FormError, TextField } from "@/components/fields";
import { useFormSubmit } from "@/lib/use-form-submit";
import { login } from "../actions";

export function LoginForm() {
  const { result, pending, onSubmit } = useFormSubmit(login);
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-5">Log in</h1>
      <FormError message={result?.error} />
      <TextField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
        className="mb-5"
        labelAside={<Link href="/forgot-password">Forgot password?</Link>}
      />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Logging in..." : "Log in"}
      </button>
      <p className="muted mt-5 border-t border-gray-200 pt-4 text-center">
        No account yet? <Link href="/signup">Sign up</Link>
      </p>
    </form>
  );
}
