import Link from "next/link";
import { Logo } from "./logo";
import { Plus } from "lucide-react";

export function TopNav({ variant = "app" }: { variant?: "landing" | "app" }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link href="/dashboard" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:text-white sm:block">
            My Trips
          </Link>
          {variant === "landing" ? (
            <Link href="/trips/new" className="btn-primary">
              Plan a trip
            </Link>
          ) : (
            <Link href="/trips/new" className="btn-primary">
              <Plus className="h-4 w-4" /> New trip
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
