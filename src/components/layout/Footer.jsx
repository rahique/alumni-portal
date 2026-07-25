/**
 * Site footer. The copyright year comes from the clock rather than a hardcoded
 * number, so it never goes stale.
 */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto px-4 py-5 sm:px-6 lg:px-8">
        <p className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Alumni Portal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
