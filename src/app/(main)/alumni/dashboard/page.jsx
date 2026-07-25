import { createClient } from "@/lib/supabase/server";
import { requireRole, signOutAlumni } from "@/lib/actions/auth";
import { AlumniDashboardTabs } from "@/components/AlumniDashboardTabs";
import {
  DashboardHeading,
  StatGrid,
} from "@/components/dashboard/DashboardChrome";

/**
 * The mentor dashboard: requests waiting on an answer, and sessions already
 * agreed.
 *
 * requireRole() runs first and bounces anyone who isn't a signed-in alumni.
 */
export default async function AlumniDashboardPage() {
  const { user, profile } = await requireRole("alumni");
  const supabase = await createClient();

  // Join the student's name and department so the request cards can show who's
  // asking without another query.
  const { data: allMeetings } = await supabase
    .from("meetings")
    .select(
      `
      *,
      student:profiles!student_id(full_name, department)
    `,
    )
    .eq("alumni_id", user.id)
    .order("meeting_date", { ascending: false });

  const meetingList = allMeetings ?? [];

  const pendingRequests = meetingList.filter(
    (meeting) => meeting.status === "pending",
  );

  // Confirmed and completed sessions share a tab: both are meetings that were
  // agreed to, just on either side of the actual date.
  const confirmedMeetings = meetingList.filter(
    (meeting) =>
      meeting.status === "confirmed" || meeting.status === "completed",
  );

  const confirmedCount = confirmedMeetings.filter(
    (meeting) => meeting.status === "confirmed",
  ).length;

  const completedCount = confirmedMeetings.filter(
    (meeting) => meeting.status === "completed",
  ).length;

  // "Students mentored" counts people, not sessions, so de-duplicate by student.
  const uniqueStudents = new Set(
    confirmedMeetings.map((meeting) => meeting.student_id),
  ).size;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <DashboardHeading
        title="Mentor Dashboard"
        userName={profile.full_name}
        signOutAction={signOutAlumni}
      />

      <StatGrid
        stats={[
          { label: "Pending Requests", value: pendingRequests.length },
          { label: "Confirmed Sessions", value: confirmedCount },
          { label: "Completed", value: completedCount },
          { label: "Students Mentored", value: uniqueStudents },
        ]}
      />

      <section className="mt-10">
        <AlumniDashboardTabs
          pendingRequests={pendingRequests}
          confirmedMeetings={confirmedMeetings}
          // Open on whatever needs attention: requests if any are unanswered.
          defaultTab={pendingRequests.length > 0 ? "requests" : "meetings"}
        />
      </section>
    </div>
  );
}
