"use client";

import { FormError, TextField } from "@/components/fields";
import { useFormSubmit } from "@/lib/use-form-submit";
import { placeOrder } from "../actions";

export function CheckoutForm() {
  const { result, pending, onSubmit } = useFormSubmit(placeOrder);
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormError message={result?.error} />
      <TextField name="name" label="Name" autoComplete="name" error={errors.name} />
      <TextField name="address" label="Address" autoComplete="street-address" error={errors.address} />
      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <TextField
          name="city"
          label="City"
          autoComplete="address-level2"
          error={errors.city}
          className=""
        />
        <TextField
          name="postalCode"
          label="Postal code"
          autoComplete="postal-code"
          error={errors.postalCode}
          className=""
        />
      </div>
      <div className="flex justify-end border-t border-gray-200 pt-4">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Placing order..." : "Place order"}
        </button>
      </div>
    </form>
  );
}
