import Link from "next/link";
import { Menu, X } from "lucide-react";
import { getCurrentUserRole } from "@/lib/actions/auth";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

export async function Header() {
  const role = await getCurrentUserRole();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 text-[15px] font-bold tracking-[-0.375px] text-foreground">
          Alumni Portal
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          <Link href="/" className="px-3 py-1.5 text-sm text-foreground transition hover:text-foreground/80">
            Home
          </Link>
          <Link
            href="/gallery"
            className="px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground"
          >
            Gallery
          </Link>
          {role === "student" && (
            <Link href="/student/dashboard" className="px-3 py-1.5 text-sm font-medium text-success">
              Dashboard
            </Link>
          )}
          {role === "alumni" && (
            <Link href="/alumni/dashboard" className="px-3 py-1.5 text-sm font-medium text-success">
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {role ? null : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/student/login"
                className="border border-border px-[17px] py-[7px] text-sm font-medium text-muted-foreground transition hover:text-foreground"
              >
                Student
              </Link>
              <Link
                href="/alumni/login"
                className="border border-[rgba(0,166,62,0.3)] bg-secondary px-[17px] py-[7px] text-sm font-medium text-secondary-foreground transition hover:opacity-90"
              >
                Alumni
              </Link>
            </div>
          )}
          <ThemeToggle />
          <MobileNav role={role} />
        </div>
      </div>
    </header>
  );
}

function MobileNav({ role }: { role: "student" | "alumni" | null }) {
  return (
    <details className="relative md:hidden">
      <summary className="flex cursor-pointer list-none items-center rounded-lg border border-border bg-muted p-2 text-foreground hover:bg-accent [&::-webkit-details-marker]:hidden">
        <Menu className="h-5 w-5 open:hidden" />
        <X className="hidden h-5 w-5 open:block" />
      </summary>
      <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-popover py-2 shadow-lg">
        <Link href="/" className="block px-4 py-2 text-sm text-foreground hover:bg-accent">
          Home
        </Link>
        <Link href="/gallery" className="block px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
          Gallery
        </Link>
        {role === "student" ? (
          <Link
            href="/student/dashboard"
            className="block px-4 py-2 text-sm font-medium text-success hover:bg-accent"
          >
            Dashboard
          </Link>
        ) : role === "alumni" ? (
          <Link
            href="/alumni/dashboard"
            className="block px-4 py-2 text-sm font-medium text-success hover:bg-accent"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link
              href="/student/login"
              className="block px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Student Login
            </Link>
            <Link
              href="/alumni/login"
              className={cn(
                "block px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-accent",
              )}
            >
              Alumni Login
            </Link>
          </>
        )}
      </div>
    </details>
  );
}
