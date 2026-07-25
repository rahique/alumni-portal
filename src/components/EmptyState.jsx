import Link from "next/link";

/**
 * Dashed placeholder card shown wherever a list has nothing in it yet.
 *
 * Pass both `actionLabel` and `actionHref` to add a button nudging the user
 * toward whatever would fill the list (usually browsing the gallery).
 */
export function EmptyState({ message, actionLabel, actionHref }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-accent px-6 py-12 text-center">
      <p className="text-muted-foreground">{message}</p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
