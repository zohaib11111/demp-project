/**
 * Creates (or updates) a confirmed test user and resets their data to a known state:
 *   - 3 tasks: "Write report" (High, not done), "Book flights" (Medium, not done), "Pay rent" (High, done)
 *   - empty cart, no orders, no contact messages
 *   - display name "Test User"
 *
 * Usage: npm run seed:test-user
 * Reads NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TEST_USER_EMAIL and
 * TEST_USER_PASSWORD from the environment or from .env.local.
 */
import { existsSync } from "node:fs";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

// Same files Next.js reads; values already set win, so .env.local takes priority over .env.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name}. Add it to .env.local (see .env.example).`);
    process.exit(1);
  }
  return value;
}

const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const email = requireEnv("TEST_USER_EMAIL").trim().toLowerCase();
const password = requireEnv("TEST_USER_PASSWORD");

if (password.length < 8) {
  console.error("TEST_USER_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(client: SupabaseClient, target: string): Promise<User | null> {
  const perPage = 1000;
  for (let page = 1; ; page++) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Could not list users: ${error.message}`);
    const match = data.users.find((u) => u.email?.toLowerCase() === target);
    if (match) return match;
    if (data.users.length < perPage) return null;
  }
}

async function ensureUser(): Promise<User> {
  const existing = await findUserByEmail(supabase, email);
  if (existing) {
    const { data, error } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
    });
    if (error) throw new Error(`Could not update test user: ${error.message}`);
    console.log(`Updated existing test user ${email}`);
    return data.user;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw new Error(`Could not create test user: ${error.message}`);
  console.log(`Created test user ${email}`);
  return data.user;
}

async function check<T extends { error: { message: string } | null }>(
  label: string,
  query: PromiseLike<T>,
) {
  const { error } = await query;
  if (error) throw new Error(`${label}: ${error.message}`);
}

async function resetData(userId: string) {
  await check("Delete tasks", supabase.from("tasks").delete().eq("user_id", userId));
  await check("Delete cart", supabase.from("cart_items").delete().eq("user_id", userId));
  await check("Delete orders", supabase.from("orders").delete().eq("user_id", userId));
  await check(
    "Delete contact messages",
    supabase.from("contact_messages").delete().eq("user_id", userId),
  );

  await check(
    "Reset profile",
    supabase.from("profiles").upsert({ id: userId, display_name: "Test User" }),
  );

  // Stagger created_at so the tasks always list in this order.
  const base = Date.now() - 60_000;
  const at = (i: number) => new Date(base + i * 1000).toISOString();
  await check(
    "Insert tasks",
    supabase.from("tasks").insert([
      { user_id: userId, title: "Write report", priority: "high", done: false, created_at: at(0) },
      { user_id: userId, title: "Book flights", priority: "medium", done: false, created_at: at(1) },
      { user_id: userId, title: "Pay rent", priority: "high", done: true, created_at: at(2) },
    ]),
  );
}

async function main() {
  const user = await ensureUser();
  await resetData(user.id);
  console.log("Reset data: 3 tasks, empty cart, no orders.");
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  console.error("Did you run supabase/schema.sql and set the correct keys in .env.local?");
  process.exit(1);
});
