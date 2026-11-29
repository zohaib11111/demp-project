import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatMoney } from "@/lib/cart";
import { createClient } from "@/lib/supabase/server";
import { CartSummary } from "../../cart-summary";

export const metadata: Metadata = { title: "Order placed" };

type OrderDetails = {
  items: { product_id: string; name: string; quantity: number; line_total_cents: number }[];
  subtotal_cents: number;
  discount_cents: number;
  total_cents: number;
  shipping: { name: string; address: string; city: string; postalCode: string };
};

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  await requireUser();
  const { orderNumber } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("order_number, details, created_at")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (!order) {
    return (
      <div>
        <div className="page-header">
          <h1>Order not found</h1>
        </div>
        <Link href="/app/shop">Back to shop</Link>
      </div>
    );
  }

  const details = order.details as OrderDetails;
  const placedAt = new Date(order.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="max-w-xl">
      <div className="page-header">
        <h1>Order placed</h1>
        <Link href="/app/shop">Back to shop</Link>
      </div>

      <div className="form-success">
        Your order number is <strong data-testid="order-number">{order.order_number}</strong>.
      </div>

      <section className="card mb-4">
        <div className="card-header">
          <h2>Items</h2>
          <span className="muted text-[13px]">{placedAt}</span>
        </div>
        <div className="card-body">
          <ul className="mb-4 divide-y divide-gray-100">
            {details.items.map((item) => (
              <li key={item.product_id} className="flex justify-between gap-2 py-2 first:pt-0">
                <span>
                  {item.name} <span className="muted">x {item.quantity}</span>
                </span>
                <span className="num">{formatMoney(item.line_total_cents)}</span>
              </li>
            ))}
          </ul>
          <CartSummary
            cart={{
              subtotalCents: details.subtotal_cents,
              discountCents: details.discount_cents,
              totalCents: details.total_cents,
            }}
          />
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <h2>Ship to</h2>
        </div>
        <div className="card-body">
          <p className="font-medium text-gray-900">{details.shipping.name}</p>
          <p>{details.shipping.address}</p>
          <p>
            {details.shipping.city} {details.shipping.postalCode}
          </p>
        </div>
      </section>
    </div>
  );
}
