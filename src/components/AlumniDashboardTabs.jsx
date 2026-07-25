"use client";

import { useState } from "react";
import { MeetingCard } from "./MeetingCard";
import { PendingRequestCard } from "./PendingRequestCard";
import { EmptyState } from "./EmptyState";

/**
 * The two-tab section of the mentor dashboard: requests awaiting an answer, and
 * meetings that are already agreed.
 *
 * The page picks `defaultTab`, opening on "requests" when there's something to
 * action so alumni see it without hunting.
 *
 * @param {object} props
 * @param {import("@/lib/types").MeetingWithProfiles[]} props.pendingRequests
 * @param {import("@/lib/types").MeetingWithProfiles[]} props.confirmedMeetings
 * @param {"requests" | "meetings"} props.defaultTab
 */
export function AlumniDashboardTabs({
  pendingRequests,
  confirmedMeetings,
  defaultTab,
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div>
      <div className="flex gap-1 rounded-lg border border-border bg-muted p-1">
        <button
          onClick={() => setActiveTab("requests")}
          className={tabClassName(activeTab === "requests")}
        >
          Meeting Requests
          {/* Unanswered count, so alumni can see there's work waiting. */}
          {pendingRequests.length > 0 && (
            <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-xs text-warning">
              {pendingRequests.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("meetings")}
          className={tabClassName(activeTab === "meetings")}
        >
          Meetings
        </button>
      </div>

      <div className="mt-6">
        {activeTab === "requests" &&
          (pendingRequests.length === 0 ? (
            <EmptyState message="Students can request meetings from the gallery." />
          ) : (
            <div className="grid gap-4">
              {pendingRequests.map((meeting) => (
                <PendingRequestCard key={meeting.id} meeting={meeting} />
              ))}
            </div>
          ))}

        {activeTab === "meetings" &&
          (confirmedMeetings.length === 0 ? (
            <EmptyState message="Accepted meeting requests will appear here." />
          ) : (
            <div className="grid gap-4">
              {confirmedMeetings.map((meeting) => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  viewerRole="alumni"
                />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}

/** Styles a tab button: raised white card when selected, flat grey when not. */
function tabClassName(isActive) {
  return `flex-1 rounded-md px-4 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-card text-foreground shadow-sm"
      : "text-muted-foreground hover:text-foreground"
  }`;
}
