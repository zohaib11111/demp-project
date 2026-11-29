"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { FormError } from "@/components/fields";
import { formatMoney, MAX_QUANTITY, type CartTotals } from "@/lib/cart";
import type { ActionResult } from "@/lib/form";
import { PRODUCTS } from "@/lib/products";
import { addToCart, changeQuantity, removeFromCart } from "./actions";
import { CartSummary } from "./cart-summary";

export function Shop({ cart }: { cart: CartTotals }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const itemCount = cart.lines.reduce((sum, l) => sum + l.quantity, 0);

  function run(action: () => Promise<ActionResult>) {
    startTransition(async () => {
      const result = await action();
      startTransition(() => setError(result.ok ? undefined : result.error));
    });
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <section className="card min-w-0 flex-1" aria-labelledby="products-heading">
        <div className="card-header">
          <h2 id="products-heading">Products</h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th className="num w-28">Price</th>
              <th className="w-32"></th>
            </tr>
          </thead>
          <tbody>
            {PRODUCTS.map((product) => (
              <tr key={product.id} data-testid="product-row">
                <td className="font-medium text-gray-900">{product.name}</td>
                <td className="num">{formatMoney(product.priceCents)}</td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-small"
                    disabled={pending}
                    onClick={() => run(() => addToCart(product.id))}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    Add to cart
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card md:w-80" aria-labelledby="cart-heading">
        <div className="card-header">
          <h2 id="cart-heading">Cart</h2>
          <span className="muted text-[13px]" data-testid="cart-count">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="card-body">
          <FormError message={error} />
          {cart.lines.length === 0 ? (
            <p className="muted mb-4 rounded border border-dashed border-gray-300 py-6 text-center">
              Your cart is empty.
            </p>
          ) : (
            <ul className="mb-4 divide-y divide-gray-100">
              {cart.lines.map((line) => (
                <li key={line.product.id} className="py-3 first:pt-0" data-testid="cart-item">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-gray-900">{line.product.name}</span>
                    <span className="num">{formatMoney(line.lineTotalCents)}</span>
                  </div>
                  <div className="muted mb-2 text-[13px]">
                    {formatMoney(line.product.priceCents)} each
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="segmented">
                      <button
                        type="button"
                        disabled={pending || line.quantity <= 1}
                        onClick={() => run(() => changeQuantity(line.product.id, -1))}
                        aria-label={`Decrease quantity of ${line.product.name}`}
                        className="w-8 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        -
                      </button>
                      <span
                        className="flex w-9 items-center justify-center border-x border-gray-300 text-[13px] font-medium tabular-nums"
                        aria-label={`Quantity of ${line.product.name}`}
                      >
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={pending || line.quantity >= MAX_QUANTITY}
                        onClick={() => run(() => changeQuantity(line.product.id, 1))}
                        aria-label={`Increase quantity of ${line.product.name}`}
                        className="w-8 !border-l-0 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-small btn-danger ml-auto"
                      disabled={pending}
                      onClick={() => run(() => removeFromCart(line.product.id))}
                      aria-label={`Remove ${line.product.name} from cart`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <CartSummary cart={cart} />
          <div className="mt-4">
            {cart.lines.length > 0 ? (
              <Link href="/app/shop/checkout" className="btn btn-primary w-full">
                Checkout
              </Link>
            ) : (
              <button type="button" className="btn btn-primary w-full" disabled>
                Checkout
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
