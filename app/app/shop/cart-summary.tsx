import { formatMoney, type CartTotals } from "@/lib/cart";

type Totals = Pick<CartTotals, "subtotalCents" | "discountCents" | "totalCents">;

export function CartSummary({ cart }: { cart: Totals }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-4">
        <span className="muted">Subtotal</span>
        <span className="num" data-testid="cart-subtotal">
          {formatMoney(cart.subtotalCents)}
        </span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="muted">Discount (10% over $50)</span>
        <span
          className={`num ${cart.discountCents > 0 ? "text-green-700" : ""}`}
          data-testid="cart-discount"
        >
          {cart.discountCents > 0 ? `-${formatMoney(cart.discountCents)}` : formatMoney(0)}
        </span>
      </div>
      <div className="mt-2 flex justify-between gap-4 border-t border-gray-200 pt-2 text-[15px] font-semibold text-gray-900">
        <span>Total</span>
        <span className="num" data-testid="cart-total">
          {formatMoney(cart.totalCents)}
        </span>
      </div>
    </div>
  );
}
