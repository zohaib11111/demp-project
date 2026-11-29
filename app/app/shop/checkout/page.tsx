import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatMoney } from "@/lib/cart";
import { loadCart } from "@/lib/cart-data";
import { CartSummary } from "../cart-summary";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  await requireUser();
  const cart = await loadCart();

  return (
    <div>
      <div className="page-header">
        <h1>Checkout</h1>
        <Link href="/app/shop">Back to shop</Link>
      </div>
      {!cart ? (
        <p className="form-error">Could not load your cart. Please refresh the page.</p>
      ) : cart.lines.length === 0 ? (
        <div className="card empty-state">
          Your cart is empty. <Link href="/app/shop">Back to shop</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <section className="card min-w-0 flex-1">
            <div className="card-header">
              <h2>Shipping details</h2>
            </div>
            <div className="card-body">
              <CheckoutForm />
            </div>
          </section>
          <section className="card md:w-80">
            <div className="card-header">
              <h2>Order summary</h2>
            </div>
            <div className="card-body">
              <ul className="mb-4 divide-y divide-gray-100">
                {cart.lines.map((line) => (
                  <li key={line.product.id} className="flex justify-between gap-2 py-2 first:pt-0">
                    <span>
                      {line.product.name} <span className="muted">x {line.quantity}</span>
                    </span>
                    <span className="num">{formatMoney(line.lineTotalCents)}</span>
                  </li>
                ))}
              </ul>
              <CartSummary cart={cart} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
