import type { MeetingStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

const styles: Record<MeetingStatus, string> = {
  pending:
    "bg-warning/15 text-warning border border-warning/30",
  confirmed:
    "bg-success/15 text-success border border-success/30",
  declined:
    "bg-destructive/15 text-destructive border border-destructive/30",
  completed:
    "bg-accent text-foreground border border-border",
  cancelled:
    "bg-accent text-muted-foreground border border-border",
};

export function StatusBadge({ status }: { status: MeetingStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}
