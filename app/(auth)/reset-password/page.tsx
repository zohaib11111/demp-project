import type { Metadata } from "next";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Set new password" };

export default async function ResetPasswordPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div>
        <h1 className="mb-2">Set new password</h1>
        <p className="muted mb-5">This reset link is invalid or has expired.</p>
        <Link href="/forgot-password" className="btn w-full">
          Request a new link
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
