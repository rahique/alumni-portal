import { cn } from "@/lib/utils";

// One colour per meeting status: amber while waiting, green once agreed,
// red when turned down, neutral grey for anything already finished.
const STATUS_STYLES = {
  pending: "bg-warning/15 text-warning border border-warning/30",
  confirmed: "bg-success/15 text-success border border-success/30",
  declined: "bg-destructive/15 text-destructive border border-destructive/30",
  completed: "bg-accent text-foreground border border-border",
  cancelled: "bg-accent text-muted-foreground border border-border",
};

/**
 * Small coloured pill showing where a meeting stands.
 *
 * @param {object} props
 * @param {"pending" | "confirmed" | "declined" | "completed" | "cancelled"} props.status
 */
export function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        STATUS_STYLES[status],
      )}
    >
      {status}
    </span>
  );
}
