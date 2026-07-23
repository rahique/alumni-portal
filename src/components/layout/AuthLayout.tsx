import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

interface AuthLayoutProps {
  children: React.ReactNode;
  role: "student" | "alumni";
}

export function AuthLayout({ children, role }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AuthHeader role={role} />
      <main className="flex flex-1 items-center justify-center px-4 py-16">{children}</main>
      <Footer />
    </div>
  );
}

function AuthHeader({ role }: { role: "student" | "alumni" }) {
  const isStudent = role === "student";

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
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/student/login"
              className={cn(
                "px-[17px] py-[7px] text-sm font-medium transition",
                isStudent
                  ? "border border-border text-muted-foreground hover:text-foreground"
                  : "border border-border bg-secondary text-secondary-foreground hover:opacity-90",
              )}
            >
              Student
            </Link>
            <Link
              href="/alumni/login"
              className={cn(
                "px-[17px] py-[7px] text-sm font-medium transition",
                !isStudent
                  ? "border border-border text-muted-foreground hover:text-foreground"
                  : "border border-[rgba(0,166,62,0.3)] bg-secondary text-secondary-foreground hover:opacity-90",
              )}
            >
              Alumni
            </Link>
          </div>
          <ThemeToggle />
          <MobileNav role={role} />
        </div>
      </div>
    </header>
  );
}

function MobileNav({ role }: { role: "student" | "alumni" }) {
  return (
    <details className="relative sm:hidden">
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
        <Link
          href="/student/login"
          className={cn(
            "block px-4 py-2 text-sm hover:bg-accent",
            role === "student" ? "text-muted-foreground" : "font-medium text-secondary-foreground",
          )}
        >
          Student Login
        </Link>
        <Link
          href="/alumni/login"
          className={cn(
            "block px-4 py-2 text-sm hover:bg-accent",
            role === "alumni" ? "text-muted-foreground" : "font-medium text-secondary-foreground",
          )}
        >
          Alumni Login
        </Link>
      </div>
    </details>
  );
}
