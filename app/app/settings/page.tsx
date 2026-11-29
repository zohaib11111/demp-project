import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DeleteDataSection, DisplayNameForm } from "./settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="max-w-xl">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <section className="card mb-6">
        <div className="card-header">
          <h2>Account</h2>
        </div>
        <div className="card-body">
          <div className="label">Email</div>
          <p className="text-gray-900">{user.email}</p>
        </div>
      </section>

      <DisplayNameForm displayName={profile?.display_name ?? ""} />
      <DeleteDataSection />
    </div>
  );
}
