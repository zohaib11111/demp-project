"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionResult } from "@/lib/form";

/**
 * Submits a form to a server action without React's automatic form reset,
 * so field values stay in place when validation fails.
 */
export function useFormSubmit(
  action: (formData: FormData) => Promise<ActionResult>,
  options: { resetOnSuccess?: boolean } = {},
) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const next = await action(formData);
      startTransition(() => {
        setResult(next);
        if (next?.ok && options.resetOnSuccess) form.reset();
      });
    });
  }

  return { result, pending, onSubmit, setResult };
}
