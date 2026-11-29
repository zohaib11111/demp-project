export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="topbar">
        <div className="mx-auto flex h-13 max-w-[1000px] items-center px-4 text-[15px] font-semibold text-gray-900">
          Momentic Demo App
        </div>
      </header>
      <main className="mx-auto w-full max-w-[380px] px-4 pt-16 pb-10">
        <div className="card p-6">{children}</div>
      </main>
    </div>
  );
}
