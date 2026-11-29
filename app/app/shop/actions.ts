"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { computeCart, MAX_QUANTITY } from "@/lib/cart";
import { formString, toFieldErrors, type ActionResult } from "@/lib/form";
import { getProduct } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";
import { requiredText } from "@/lib/validation";

const CART_ERROR = "Could not update your cart. Please try again.";

function validProduct(productId: unknown): productId is string {
  return typeof productId === "string" && Boolean(getProduct(productId));
}

export async function addToCart(productId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!validProduct(productId)) return { ok: false, error: CART_ERROR };

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("product_id", productId)
    .maybeSingle();
  if (readError) return { ok: false, error: CART_ERROR };

  const { error } = existing
    ? await supabase
        .from("cart_items")
        .update({ quantity: Math.min(existing.quantity + 1, MAX_QUANTITY) })
        .eq("id", existing.id)
    : await supabase
        .from("cart_items")
        .insert({ user_id: user.id, product_id: productId, quantity: 1 });
  if (error) return { ok: false, error: CART_ERROR };

  revalidatePath("/app/shop");
  return { ok: true };
}

export async function changeQuantity(productId: string, delta: number): Promise<ActionResult> {
  await requireUser();
  if (!validProduct(productId) || (delta !== 1 && delta !== -1)) {
    return { ok: false, error: CART_ERROR };
  }

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("product_id", productId)
    .maybeSingle();
  if (readError || !existing) return { ok: false, error: CART_ERROR };

  const quantity = Math.max(1, Math.min(existing.quantity + delta, MAX_QUANTITY));
  const { error } = await supabase.from("cart_items").update({ quantity }).eq("id", existing.id);
  if (error) return { ok: false, error: CART_ERROR };

  revalidatePath("/app/shop");
  return { ok: true };
}

export async function removeFromCart(productId: string): Promise<ActionResult> {
  await requireUser();
  if (!validProduct(productId)) return { ok: false, error: CART_ERROR };

  const supabase = await createClient();
  const { error } = await supabase.from("cart_items").delete().eq("product_id", productId);
  if (error) return { ok: false, error: CART_ERROR };

  revalidatePath("/app/shop");
  return { ok: true };
}

const checkoutSchema = z.object({
  name: requiredText("Name", 100),
  address: requiredText("Address", 200),
  city: requiredText("City", 100),
  postalCode: z
    .string()
    .trim()
    .min(1, "Postal code is required.")
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/, "Enter a valid postal code."),
});

function makeOrderNumber() {
  return `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function placeOrder(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = checkoutSchema.safeParse({
    name: formString(formData, "name"),
    address: formString(formData, "address"),
    city: formString(formData, "city"),
    postalCode: formString(formData, "postalCode"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data: rows, error: cartError } = await supabase
    .from("cart_items")
    .select("product_id, quantity");
  if (cartError) return { ok: false, error: "Could not place your order. Please try again." };

  const cart = computeCart(rows ?? []);
  if (cart.lines.length === 0) return { ok: false, error: "Your cart is empty." };

  const details = {
    items: cart.lines.map((l) => ({
      product_id: l.product.id,
      name: l.product.name,
      price_cents: l.product.priceCents,
      quantity: l.quantity,
      line_total_cents: l.lineTotalCents,
    })),
    subtotal_cents: cart.subtotalCents,
    discount_cents: cart.discountCents,
    total_cents: cart.totalCents,
    shipping: parsed.data,
  };

  let orderNumber: string | null = null;
  for (let attempt = 0; attempt < 5 && !orderNumber; attempt++) {
    const candidate = makeOrderNumber();
    const { error } = await supabase.from("orders").insert({
      user_id: user.id,
      order_number: candidate,
      total: cart.totalCents / 100,
      details,
    });
    if (!error) orderNumber = candidate;
    else if (error.code !== "23505") break; // 23505 = duplicate order number, try another
  }
  if (!orderNumber) return { ok: false, error: "Could not place your order. Please try again." };

  await supabase.from("cart_items").delete().eq("user_id", user.id);

  revalidatePath("/app/shop");
  redirect(`/app/shop/orders/${orderNumber}`);
}
