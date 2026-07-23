"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Star, Calendar, ArrowUpRight } from "lucide-react";
import type { Profile } from "@/lib/types";
import { parseRoleCompany } from "@/lib/utils";
import { toggleSavedAlumni } from "@/lib/actions/meetings";
import { MeetingRequestModal } from "./MeetingRequestModal";

interface AlumniCardProps {
  alumni: Profile;
  isStarred?: boolean;
  viewerRole: "guest" | "student" | "alumni";
}

export function AlumniCard({ alumni, isStarred = false, viewerRole }: AlumniCardProps) {
  const [starred, setStarred] = useState(isStarred);
  const [showModal, setShowModal] = useState(false);
  const [starPending, setStarPending] = useState(false);
  const { role, company } = parseRoleCompany(alumni.job_title, alumni.company);

  useEffect(() => {
    setStarred(isStarred);
  }, [isStarred]);

  async function handleStar() {
    setStarPending(true);
    const result = await toggleSavedAlumni(alumni.id);
    if (result.success) {
      setStarred((s) => !s);
    }
    setStarPending(false);
  }

  return (
    <>
      <article className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-secondary-foreground">
            {alumni.full_name.charAt(0)}
          </div>
          {viewerRole === "student" && (
            <button
              onClick={handleStar}
              disabled={starPending}
              aria-label={starred ? "Remove from saved" : "Save alumni"}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent disabled:opacity-50"
            >
              <Star
                className={`h-5 w-5 ${starred ? "fill-warning text-warning" : ""}`}
              />
            </button>
          )}
        </div>

        <h3 className="mt-3 text-lg font-semibold text-card-foreground">{alumni.full_name}</h3>
        <p className="text-sm font-medium text-success">{role}</p>
        {company && <p className="text-sm text-muted-foreground">{company}</p>}

        <div className="mt-3 space-y-1 text-sm text-muted-foreground">
          <p>{alumni.department}</p>
          <p>Class of {alumni.batch_year}</p>
          {alumni.location && <p>{alumni.location}</p>}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link
            href="/gallery"
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            aria-label="View profile"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {viewerRole === "guest" && (
            <Link
              href="/student/login"
              className="ml-auto flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              <Calendar className="h-4 w-4" />
              Sign in to Request
            </Link>
          )}

          {viewerRole === "student" && (
            <button
              onClick={() => setShowModal(true)}
              className="ml-auto flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
            >
              <Calendar className="h-4 w-4" />
              Request Meeting
            </button>
          )}
        </div>
      </article>

      {showModal && (
        <MeetingRequestModal
          alumni={alumni}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
