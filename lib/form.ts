import type { z } from "zod";

export type FieldErrors = Partial<Record<string, string>>;

export type ActionResult = {
  ok: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
  message?: string;
};

export const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Keep the first error message for each field. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
