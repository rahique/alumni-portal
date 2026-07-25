"use client";

import { useState, useTransition } from "react";
import { Calendar, Clock } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { acceptMeeting, declineMeeting } from "@/lib/actions/meetings";
import { StatusBadge } from "./StatusBadge";

/**
 * An incoming meeting request on the mentor dashboard, with Accept and Decline.
 *
 * Accepting takes two clicks on purpose: the first reveals an optional box for a
 * video call link, the second commits. That way alumni can attach a Meet or Zoom
 * link at the moment they agree, instead of chasing it up separately.
 *
 * @param {object} props
 * @param {import("@/lib/types").MeetingWithProfiles} props.meeting
 */
export function PendingRequestCard({ meeting }) {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [meetingLink, setMeetingLink] = useState("");
  const [error, setError] = useState(null);

  // useTransition keeps the buttons disabled while the server action runs,
  // without us having to manage a separate "saving" flag.
  const [isPending, startTransition] = useTransition();

  /** Confirms the request, passing the link along if one was typed. */
  function handleAccept() {
    startTransition(async () => {
      const result = await acceptMeeting(meeting.id, meetingLink || undefined);
      if (result.error) setError(result.error);
    });
  }

  /** Turns the request down. */
  function handleDecline() {
    startTransition(async () => {
      const result = await declineMeeting(meeting.id);
      if (result.error) setError(result.error);
    });
  }

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-card-foreground">
            {meeting.student?.full_name ?? "Student"}
          </h3>
          <p className="text-sm text-muted-foreground">
            {meeting.student?.department}
          </p>
        </div>
        <StatusBadge status="pending" />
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

      {showLinkInput && (
        <div className="mt-4">
          <label
            htmlFor={`link-${meeting.id}`}
            className="block text-sm font-medium text-foreground"
          >
            Meeting link (optional)
          </label>
          <input
            id={`link-${meeting.id}`}
            type="url"
            value={meetingLink}
            onChange={(event) => setMeetingLink(event.target.value)}
            placeholder="https://meet.google.com/..."
            className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>
      )}

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      <div className="mt-4 flex gap-3">
        {showLinkInput ? (
          <button
            onClick={handleAccept}
            disabled={isPending}
            className="rounded-lg bg-success px-4 py-2 text-sm font-medium text-success-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Confirming..." : "Confirm Accept"}
          </button>
        ) : (
          <button
            onClick={() => setShowLinkInput(true)}
            className="rounded-lg bg-success px-4 py-2 text-sm font-medium text-success-foreground transition hover:opacity-90"
          >
            Accept
          </button>
        )}

        <button
          onClick={handleDecline}
          disabled={isPending}
          className="rounded-lg border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
        >
          {isPending ? "Declining..." : "Decline"}
        </button>
      </div>
    </article>
  );
}
