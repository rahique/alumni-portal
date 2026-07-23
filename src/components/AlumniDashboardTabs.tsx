"use client";

import { useState } from "react";
import type { MeetingWithProfiles } from "@/lib/types";
import { MeetingCard } from "./MeetingCard";
import { PendingRequestCard } from "./PendingRequestCard";
import { EmptyState } from "./EmptyState";

interface AlumniDashboardTabsProps {
  pendingRequests: MeetingWithProfiles[];
  confirmedMeetings: MeetingWithProfiles[];
  defaultTab: "requests" | "meetings";
}

export function AlumniDashboardTabs({
  pendingRequests,
  confirmedMeetings,
  defaultTab,
}: AlumniDashboardTabsProps) {
  const [tab, setTab] = useState<"requests" | "meetings">(defaultTab);

  return (
    <div>
      <div className="flex gap-1 rounded-lg border border-border bg-muted p-1">
        <button
          onClick={() => setTab("requests")}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition ${
            tab === "requests"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Meeting Requests
          {pendingRequests.length > 0 && (
            <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-xs text-warning">
              {pendingRequests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("meetings")}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition ${
            tab === "meetings"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Meetings
        </button>
      </div>

      <div className="mt-6">
        {tab === "requests" && (
          pendingRequests.length === 0 ? (
            <EmptyState message="Students can request meetings from the gallery." />
          ) : (
            <div className="grid gap-4">
              {pendingRequests.map((m) => (
                <PendingRequestCard key={m.id} meeting={m} />
              ))}
            </div>
          )
        )}

        {tab === "meetings" && (
          confirmedMeetings.length === 0 ? (
            <EmptyState message="Accepted meeting requests will appear here." />
          ) : (
            <div className="grid gap-4">
              {confirmedMeetings.map((m) => (
                <MeetingCard key={m.id} meeting={m} viewerRole="alumni" />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
