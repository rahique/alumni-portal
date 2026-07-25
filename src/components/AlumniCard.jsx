"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Calendar, ArrowUpRight } from "lucide-react";
import { parseRoleCompany } from "@/lib/utils";
import { toggleSavedAlumni } from "@/lib/actions/meetings";
import { MeetingRequestModal } from "./MeetingRequestModal";

/**
 * One alumni tile in the gallery and on the student dashboard.
 *
 * What the footer offers depends on who's looking:
 *   - guest   → a prompt to sign in
 *   - student → a star to bookmark them, plus a "Request Meeting" button
 *   - alumni  → nothing; alumni don't book each other
 *
 * @param {object} props
 * @param {import("@/lib/types").Profile} props.alumni
 * @param {boolean} [props.isStarred]  Whether the viewing student already saved them.
 * @param {"guest" | "student" | "alumni"} props.viewerRole
 */
export function AlumniCard({ alumni, isStarred = false, viewerRole }) {
  const [starred, setStarred] = useState(isStarred);
  const [starPending, setStarPending] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { role, company } = parseRoleCompany(alumni.job_title, alumni.company);
  const isStudent = viewerRole === "student";

  // The star is optimistic local state, so re-sync it whenever the server sends
  // down a fresh value (for example after a revalidate). Deliberately mirroring
  // a prop into state here — the server is the source of truth, the local copy
  // only exists to make the click feel instant.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStarred(isStarred);
  }, [isStarred]);

  /** Saves or unsaves this alumni, flipping the star only once the server agrees. */
  async function handleStar() {
    setStarPending(true);

    const result = await toggleSavedAlumni(alumni.id);
    if (result.success) {
      setStarred((wasStarred) => !wasStarred);
    }

    setStarPending(false);
  }

  return (
    <>
      <article className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <div className="flex items-start justify-between">
          {/* Stand-in avatar: first letter of their name, since we store no photos. */}
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-secondary-foreground">
            {alumni.full_name.charAt(0)}
          </div>

          {isStudent && (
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

        <h3 className="mt-3 text-lg font-semibold text-card-foreground">
          {alumni.full_name}
        </h3>
        <p className="text-sm font-medium text-success">{role}</p>
        {company && <p className="text-sm text-muted-foreground">{company}</p>}

        <div className="mt-3 space-y-1 text-sm text-muted-foreground">
          <p>{alumni.department}</p>
          <p>Class of {alumni.batch_year}</p>
          {alumni.location && <p>{alumni.location}</p>}
        </div>

        {/* mt-auto pins the actions to the bottom, so cards in a row line up
            even when their bios are different lengths. */}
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

          {isStudent && (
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
