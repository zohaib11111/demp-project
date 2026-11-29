"use client";

import { FieldError, FormError, FormSuccess, TextField } from "@/components/fields";
import { CONTACT_SUBJECTS, MESSAGE_MIN } from "@/lib/contact";
import { useFormSubmit } from "@/lib/use-form-submit";
import { sendContactMessage } from "./actions";

export function ContactForm() {
  const { result, pending, onSubmit } = useFormSubmit(sendContactMessage, {
    resetOnSuccess: true,
  });
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate className="card">
      <div className="card-header">
        <h2>Send a message</h2>
      </div>
      <div className="card-body">
        <FormSuccess message={result?.ok ? result.message : undefined} />
        <FormError message={result?.error} />

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <TextField name="name" label="Name" autoComplete="name" error={errors.name} className="" />
          <TextField
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email}
            className=""
          />
        </div>

        <div className="mb-4">
          <label htmlFor="subject" className="label">
            Subject
          </label>
          <select
            id="subject"
            name="subject"
            className="input"
            defaultValue=""
            aria-invalid={errors.subject ? true : undefined}
            aria-describedby={errors.subject ? "subject-error" : undefined}
          >
            <option value="">Choose a subject</option>
            {CONTACT_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <FieldError id="subject-error" message={errors.subject} />
        </div>

        <div className="mb-4">
          <div className="flex items-baseline justify-between">
            <label htmlFor="message" className="label">
              Message
            </label>
            <span className="text-[12px] text-gray-400">Minimum {MESSAGE_MIN} characters</span>
          </div>
          <textarea
            id="message"
            name="message"
            rows={6}
            className="input"
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? "message-error" : undefined}
          />
          <FieldError id="message-error" message={errors.message} />
        </div>

        <div className="mb-5">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              name="agree"
              id="agree"
              aria-invalid={errors.agree ? true : undefined}
              aria-describedby={errors.agree ? "agree-error" : undefined}
            />
            I agree
          </label>
          <FieldError id="agree-error" message={errors.agree} />
        </div>

        <div className="flex justify-end border-t border-gray-200 pt-4">
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </form>
  );
}
