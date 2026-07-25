import { createClient } from "@/lib/supabase/server";
import { requireRole, signOutStudent } from "@/lib/actions/auth";
import { AlumniCard } from "@/components/AlumniCard";
import { MeetingCard } from "@/components/MeetingCard";
import { EmptyState } from "@/components/EmptyState";
import {
  DashboardHeading,
  StatGrid,
} from "@/components/dashboard/DashboardChrome";

/**
 * The student's home base: alumni they've starred, and every meeting they've
 * asked for.
 *
 * requireRole() runs first and bounces anyone who isn't a signed-in student, so
 * everything below can assume a valid student session.
 */
export default async function StudentDashboardPage() {
  const { user, profile } = await requireRole("student");
  const supabase = await createClient();

  const savedAlumni = await getSavedAlumni(supabase, user.id);

  // Pull in each alumni's name and job alongside the meeting, so the cards don't
  // need a second round trip to say who the session is with.
  const { data: meetings } = await supabase
    .from("meetings")
    .select(
      `
      *,
      alumni:profiles!alumni_id(full_name, job_title, company)
    `,
    )
    .eq("student_id", user.id)
    .order("meeting_date", { ascending: false });

  const meetingList = meetings ?? [];

  /** Counts how many of this student's meetings are in a given state. */
  const countByStatus = (status) =>
    meetingList.filter((meeting) => meeting.status === status).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <DashboardHeading
        title="Student Dashboard"
        userName={profile.full_name}
        signOutAction={signOutStudent}
      />

      <StatGrid
        stats={[
          { label: "Saved Alumni", value: savedAlumni.length },
          { label: "Pending Requests", value: countByStatus("pending") },
          { label: "Confirmed Meetings", value: countByStatus("confirmed") },
          { label: "Completed", value: countByStatus("completed") },
        ]}
      />

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-foreground">Saved Alumni</h2>
        <div className="mt-4">
          {savedAlumni.length === 0 ? (
            <EmptyState
              message="Star alumni from the gallery to save them here."
              actionLabel="Browse Gallery"
              actionHref="/gallery"
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedAlumni.map((alumni) => (
                // Everything here is starred by definition, so the star is on.
                <AlumniCard
                  key={alumni.id}
                  alumni={alumni}
                  isStarred
                  viewerRole="student"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-foreground">My Meetings</h2>
        <div className="mt-4">
          {meetingList.length === 0 ? (
            <EmptyState
              message="Request a session from the gallery."
              actionLabel="Find Alumni"
              actionHref="/gallery"
            />
          ) : (
            <div className="grid gap-4">
              {meetingList.map((meeting) => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  viewerRole="student"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * Loads the full profiles of the alumni this student has starred.
 *
 * Two steps, because `saved_alumni` only stores ids: read the bookmarks, then
 * fetch those profiles. The second query is skipped when there are no bookmarks.
 *
 * @returns {Promise<object[]>} Alumni profiles sorted by name.
 */
async function getSavedAlumni(supabase, studentId) {
  const { data: savedRows } = await supabase
    .from("saved_alumni")
    .select("alumni_id")
    .eq("student_id", studentId);

  const alumniIds = savedRows?.map((row) => row.alumni_id) ?? [];
  if (alumniIds.length === 0) return [];

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .in("id", alumniIds)
    .order("full_name");

  return data ?? [];
}
