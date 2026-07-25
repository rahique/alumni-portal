import Link from "next/link";
import { Search } from "lucide-react";

/**
 * Placeholder for alumni search.
 *
 * The landing page's search box already posts here, so this page exists to catch
 * that and explain the feature isn't ready, rather than 404-ing. Until it's
 * built, we point people at the full gallery instead.
 */
export default function SearchPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Search className="h-7 w-7" />
      </span>

      <h1 className="mt-4 text-2xl font-bold text-foreground">
        Search Coming Soon
      </h1>
      <p className="mt-2 text-muted-foreground">
        Alumni search and filters are planned for a future release. Browse the
        gallery in the meantime.
      </p>

      <Link
        href="/gallery"
        className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
      >
        Browse Gallery
      </Link>
    </div>
  );
}
