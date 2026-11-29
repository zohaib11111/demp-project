"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { CONTACT_SUBJECTS, MESSAGE_MAX, MESSAGE_MIN } from "@/lib/contact";
import { formString, toFieldErrors, type ActionResult } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { emailSchema, requiredText } from "@/lib/validation";

const contactSchema = z.object({
  name: requiredText("Name", 100),
  email: emailSchema,
  subject: z.enum(CONTACT_SUBJECTS, "Choose a subject."),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Message must be at least ${MESSAGE_MIN} characters.`)
    .max(MESSAGE_MAX, `Message must be ${MESSAGE_MAX} characters or less.`),
  agree: z.literal("on", "You must agree before sending."),
});

export async function sendContactMessage(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = contactSchema.safeParse({
    name: formString(formData, "name"),
    email: formString(formData, "email"),
    subject: formString(formData, "subject"),
    message: formString(formData, "message"),
    agree: formString(formData, "agree"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };

  const { name, email, subject, message } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_messages")
    .insert({ user_id: user.id, name, email, subject, message });
  if (error) return { ok: false, error: "Could not send your message. Please try again." };

  return { ok: true, message: "Message sent" };
}
