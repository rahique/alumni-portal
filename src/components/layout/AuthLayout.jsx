import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

/**
 * Page frame for the login and signup screens.
 *
 * It's separate from the main site layout because these pages need their own
 * header — nobody is signed in yet, so there's no dashboard link to show, and we
 * instead highlight the Student/Alumni switch. The form is centred vertically.
 *
 * @param {object} props
 * @param {"student" | "alumni"} props.role  Which auth page this is wrapping.
 */
export function AuthLayout({ children, role }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AuthHeader role={role} />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}

/**
 * Header for the auth pages. The role you're *not* currently signing in as gets
 * the filled green button, since that's the only useful place left to go.
 *
 * @param {object} props
 * @param {"student" | "alumni"} props.role
 */
function AuthHeader({ role }) {
  const isStudent = role === "student";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-[15px] font-bold tracking-[-0.375px] text-foreground"
        >
          Alumni Portal
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          <Link
            href="/"
            className="px-3 py-1.5 text-sm text-foreground transition hover:text-foreground/80"
          >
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
              className={roleSwitchClassName(isStudent)}
            >
              Student
            </Link>
            <Link
              href="/alumni/login"
              className={roleSwitchClassName(!isStudent)}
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

/**
 * Styles one of the two role buttons. The page you're already on is played down
 * to a plain outline; the other one is highlighted as the way out.
 */
function roleSwitchClassName(isCurrentPage) {
  return cn(
    "px-[17px] py-[7px] text-sm font-medium transition",
    isCurrentPage
      ? "border border-border text-muted-foreground hover:text-foreground"
      : "border border-[rgba(0,166,62,0.3)] bg-secondary text-secondary-foreground hover:opacity-90",
  );
}

/**
 * Narrow-screen menu for the auth pages. Uses <details>/<summary> so it needs no
 * client-side JavaScript.
 *
 * @param {object} props
 * @param {"student" | "alumni"} props.role
 */
function MobileNav({ role }) {
  /** Plays down the login link for the page you're already on. */
  const loginLinkClassName = (isCurrentPage) =>
    cn(
      "block px-4 py-2 text-sm hover:bg-accent",
      isCurrentPage
        ? "text-muted-foreground"
        : "font-medium text-secondary-foreground",
    );

  return (
    <details className="relative sm:hidden">
      <summary className="flex cursor-pointer list-none items-center rounded-lg border border-border bg-muted p-2 text-foreground hover:bg-accent [&::-webkit-details-marker]:hidden">
        <Menu className="h-5 w-5 open:hidden" />
        <X className="hidden h-5 w-5 open:block" />
      </summary>

      <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-popover py-2 shadow-lg">
        <Link
          href="/"
          className="block px-4 py-2 text-sm text-foreground hover:bg-accent"
        >
          Home
        </Link>
        <Link
          href="/gallery"
          className="block px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Gallery
        </Link>
        <Link
          href="/student/login"
          className={loginLinkClassName(role === "student")}
        >
          Student Login
        </Link>
        <Link
          href="/alumni/login"
          className={loginLinkClassName(role === "alumni")}
        >
          Alumni Login
        </Link>
      </div>
    </details>
  );
}
