import { getProduct, type Product } from "@/lib/products";

export const DISCOUNT_THRESHOLD_CENTS = 5000;
export const DISCOUNT_RATE = 0.1;
export const MAX_QUANTITY = 99;

export type CartItemRow = { product_id: string; quantity: number };

export type CartLine = {
  product: Product;
  quantity: number;
  lineTotalCents: number;
};

export type CartTotals = {
  lines: CartLine[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
};

export function computeCart(rows: CartItemRow[]): CartTotals {
  const lines: CartLine[] = [];
  for (const row of rows) {
    const product = getProduct(row.product_id);
    if (!product) continue;
    lines.push({
      product,
      quantity: row.quantity,
      lineTotalCents: product.priceCents * row.quantity,
    });
  }
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const discountCents =
    subtotalCents > DISCOUNT_THRESHOLD_CENTS ? Math.round(subtotalCents * DISCOUNT_RATE) : 0;
  return { lines, subtotalCents, discountCents, totalCents: subtotalCents - discountCents };
}

const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** 123450 -> "$1,234.50" */
export function formatMoney(cents: number): string {
  return formatter.format(cents / 100);
}
