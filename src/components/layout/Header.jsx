import Link from "next/link";
import { Menu, X } from "lucide-react";
import { getCurrentUserRole } from "@/lib/actions/auth";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * The sticky site header shown on every public page.
 *
 * It's an async Server Component so it can look up who's signed in before
 * rendering: visitors get Student/Alumni login buttons, while a signed-in user
 * gets a link to their own dashboard instead.
 */
export async function Header() {
  const role = await getCurrentUserRole();
  const isSignedIn = role !== null;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-[15px] font-bold tracking-[-0.375px] text-foreground"
        >
          Alumni Portal
        </Link>

        {/* Absolute positioning keeps the nav centred in the bar regardless of
            how wide the brand and the buttons on either side happen to be. */}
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
          {isSignedIn && (
            <Link
              href={`/${role}/dashboard`}
              className="px-3 py-1.5 text-sm font-medium text-success"
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {/* Login buttons are only useful to visitors. */}
          {!isSignedIn && (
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

/**
 * The hamburger menu that replaces the nav on narrow screens.
 *
 * Built on <details>/<summary> rather than React state, so it opens and closes
 * with no JavaScript — which lets the whole header stay a Server Component.
 *
 * @param {object} props
 * @param {"student" | "alumni" | null} props.role
 */
function MobileNav({ role }) {
  const linkClassName =
    "block px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground";

  return (
    <details className="relative md:hidden">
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
        <Link href="/gallery" className={linkClassName}>
          Gallery
        </Link>

        {role ? (
          <Link
            href={`/${role}/dashboard`}
            className="block px-4 py-2 text-sm font-medium text-success hover:bg-accent"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link href="/student/login" className={linkClassName}>
              Student Login
            </Link>
            <Link
              href="/alumni/login"
              className="block px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-accent"
            >
              Alumni Login
            </Link>
          </>
        )}
      </div>
    </details>
  );
}
