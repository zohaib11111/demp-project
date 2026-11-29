import { computeCart, type CartTotals } from "@/lib/cart";
import { createClient } from "@/lib/supabase/server";

export async function loadCart(): Promise<CartTotals | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select("product_id, quantity")
    .order("id", { ascending: true });
  if (error) return null;
  return computeCart(data ?? []);
}
