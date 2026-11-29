import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";
import { AppNav } from "./app-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen">
      <header className="topbar">
        <div className="mx-auto flex h-13 max-w-[1000px] items-center justify-between gap-4 px-4">
          <Link
            href="/app"
            className="text-[15px] font-semibold text-gray-900 hover:no-underline"
          >
            Momentic Demo App
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="muted max-w-[45vw] truncate" data-testid="user-email">
              {user.email}
            </span>
            <span className="hidden h-5 w-px bg-gray-200 sm:inline-block" aria-hidden="true" />
            <form action={logout}>
              <button type="submit" className="btn btn-small">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-6 sm:flex-row sm:gap-8">
        <AppNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
