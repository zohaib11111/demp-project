"use client";

import { useState, useTransition } from "react";
import { FormError, FormSuccess, TextField } from "@/components/fields";
import type { ActionResult } from "@/lib/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { deleteAllData, updateDisplayName } from "./actions";

export function DisplayNameForm({ displayName }: { displayName: string }) {
  const { result, pending, onSubmit } = useFormSubmit(updateDisplayName);

  return (
    <form onSubmit={onSubmit} noValidate className="card mb-6">
      <div className="card-header">
        <h2>Display name</h2>
      </div>
      <div className="card-body">
        <FormSuccess message={result?.ok ? result.message : undefined} />
        <FormError message={result?.error} />
        <div className="flex flex-wrap items-start gap-3">
          <TextField
            name="displayName"
            label="Display name"
            defaultValue={displayName}
            autoComplete="nickname"
            error={result?.fieldErrors?.displayName}
            className="min-w-52 flex-1"
          />
          <div className="pt-[22px]">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              Save
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export function DeleteDataSection() {
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      const next = await deleteAllData();
      startTransition(() => {
        setResult(next);
        if (next.ok) setConfirming(false);
      });
    });
  }

  return (
    <section className="card border-red-200" aria-labelledby="delete-data-heading">
      <div className="card-header border-red-200">
        <h2 id="delete-data-heading" className="text-red-700">
          Delete data
        </h2>
      </div>
      <div className="card-body">
        <FormSuccess message={result?.ok ? result.message : undefined} />
        <FormError message={result?.error} />
        {confirming ? (
          <div className="rounded border border-red-200 bg-red-50 p-3">
            <p className="mb-3 text-red-800">
              This permanently deletes all your tasks, cart items and orders. Are you sure?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-danger-solid"
                onClick={confirmDelete}
                disabled={pending}
              >
                {pending ? "Deleting..." : "Yes, delete everything"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setConfirming(false)}
                disabled={pending}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="muted">Removes your tasks, cart and orders.</p>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setResult(null);
                setConfirming(true);
              }}
            >
              Delete all my data
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
