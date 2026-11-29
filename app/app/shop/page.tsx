import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { loadCart } from "@/lib/cart-data";
import { Shop } from "./shop";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage() {
  await requireUser();
  const cart = await loadCart();

  return (
    <div>
      <div className="page-header">
        <h1>Shop</h1>
      </div>
      {cart ? (
        <Shop cart={cart} />
      ) : (
        <p className="form-error">Could not load your cart. Please refresh the page.</p>
      )}
    </div>
  );
}
