import { Calendar, Clock, ExternalLink } from "lucide-react";
import type { MeetingWithProfiles } from "@/lib/types";
import { formatDate, formatTime, parseRoleCompany } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";

interface MeetingCardProps {
  meeting: MeetingWithProfiles;
  viewerRole: "student" | "alumni";
}

export function MeetingCard({ meeting, viewerRole }: MeetingCardProps) {
  const counterpart =
    viewerRole === "student" ? meeting.alumni : meeting.student;

  const name =
    viewerRole === "student"
      ? meeting.alumni?.full_name ?? "Alumni"
      : meeting.student?.full_name ?? "Student";

  const subtitle =
    viewerRole === "student"
      ? parseRoleCompany(
          meeting.alumni?.job_title,
          meeting.alumni?.company,
        ).role
      : meeting.student?.department;

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-card-foreground">{name}</h3>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <StatusBadge status={meeting.status} />
      </div>

      <p className="mt-3 text-sm font-medium text-foreground">{meeting.topic}</p>

      <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          {formatDate(meeting.meeting_date)}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {formatTime(meeting.meeting_time)} &middot; {meeting.duration_minutes} min
        </span>
      </div>

      {meeting.status === "confirmed" && meeting.meeting_link && (
        <a
          href={meeting.meeting_link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 rounded-lg bg-success px-4 py-2 text-sm font-medium text-success-foreground transition hover:opacity-90"
        >
          <ExternalLink className="h-4 w-4" />
          Join Meeting
        </a>
      )}
    </article>
  );
}
