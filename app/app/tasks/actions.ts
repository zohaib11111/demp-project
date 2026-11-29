"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { GENERIC_ERROR, formString, toFieldErrors, type ActionResult } from "@/lib/form";
import { PRIORITIES, TITLE_MAX } from "@/lib/tasks";

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(TITLE_MAX, `Title must be ${TITLE_MAX} characters or less.`),
  priority: z.enum(PRIORITIES, "Choose a priority."),
  due_on: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), {
      message: "Enter a valid date.",
    })
    .transform((v) => (v === "" ? null : v)),
});

const idSchema = z.uuid();

function readTask(formData: FormData) {
  return taskSchema.safeParse({
    title: formString(formData, "title"),
    priority: formString(formData, "priority"),
    due_on: formString(formData, "due_on"),
  });
}

export async function createTask(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = readTask(formData);
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert({ ...parsed.data, user_id: user.id });
  if (error) return { ok: false, error: "Could not add the task. Please try again." };

  revalidatePath("/app/tasks");
  return { ok: true };
}

export async function updateTask(formData: FormData): Promise<ActionResult> {
  await requireUser();
  const id = idSchema.safeParse(formString(formData, "id"));
  if (!id.success) return { ok: false, error: GENERIC_ERROR };
  const parsed = readTask(formData);
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update(parsed.data).eq("id", id.data);
  if (error) return { ok: false, error: "Could not save the task. Please try again." };

  revalidatePath("/app/tasks");
  return { ok: true };
}

export async function setTaskDone(taskId: string, done: boolean): Promise<ActionResult> {
  await requireUser();
  const id = idSchema.safeParse(taskId);
  if (!id.success || typeof done !== "boolean") return { ok: false, error: GENERIC_ERROR };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update({ done }).eq("id", id.data);
  if (error) return { ok: false, error: "Could not update the task. Please try again." };

  revalidatePath("/app/tasks");
  return { ok: true };
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  await requireUser();
  const id = idSchema.safeParse(taskId);
  if (!id.success) return { ok: false, error: GENERIC_ERROR };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id.data);
  if (error) return { ok: false, error: "Could not delete the task. Please try again." };

  revalidatePath("/app/tasks");
  return { ok: true };
}
