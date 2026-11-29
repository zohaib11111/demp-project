"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { formString, toFieldErrors, type ActionResult } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { requiredText } from "@/lib/validation";

export async function updateDisplayName(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = z
    .object({ displayName: requiredText("Display name", 50) })
    .safeParse({ displayName: formString(formData, "displayName") });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: parsed.data.displayName });
  if (error) return { ok: false, error: "Could not save your display name. Please try again." };

  revalidatePath("/app/settings");
  return { ok: true, message: "Display name saved." };
}

export async function deleteAllData(): Promise<ActionResult> {
  const user = await requireUser();
  const supabase = await createClient();

  const results = await Promise.all([
    supabase.from("tasks").delete().eq("user_id", user.id),
    supabase.from("cart_items").delete().eq("user_id", user.id),
    supabase.from("orders").delete().eq("user_id", user.id),
  ]);
  if (results.some((r) => r.error)) {
    return { ok: false, error: "Could not delete all of your data. Please try again." };
  }

  revalidatePath("/app", "layout");
  return { ok: true, message: "Your tasks, cart and orders have been deleted." };
}
