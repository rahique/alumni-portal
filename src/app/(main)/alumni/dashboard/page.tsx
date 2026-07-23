import { createClient } from "@/lib/supabase/server";
import { requireRole, signOutAlumni } from "@/lib/actions/auth";
import { AlumniDashboardTabs } from "@/components/AlumniDashboardTabs";
import type { MeetingWithProfiles } from "@/lib/types";

export default async function AlumniDashboardPage() {
  const { user, profile } = await requireRole("alumni");
  const supabase = await createClient();

  const { data: allMeetings } = await supabase
    .from("meetings")
    .select(`
      *,
      student:profiles!student_id(full_name, department)
    `)
    .eq("alumni_id", user.id)
    .order("meeting_date", { ascending: false });

  const meetingList = (allMeetings ?? []) as MeetingWithProfiles[];

  const pendingRequests = meetingList.filter((m) => m.status === "pending");
  const confirmedMeetings = meetingList.filter(
    (m) => m.status === "confirmed" || m.status === "completed",
  );

  const uniqueStudents = new Set(
    meetingList
      .filter((m) => m.status === "confirmed" || m.status === "completed")
      .map((m) => m.student_id),
  ).size;

  const defaultTab = pendingRequests.length > 0 ? "requests" : "meetings";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mentor Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {profile.full_name}</p>
        </div>
        <form action={signOutAlumni}>
          <button
            type="submit"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent"
          >
            Sign Out
          </button>
        </form>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Pending Requests", value: pendingRequests.length },
          { label: "Confirmed Sessions", value: confirmedMeetings.filter((m) => m.status === "confirmed").length },
          { label: "Completed", value: confirmedMeetings.filter((m) => m.status === "completed").length },
          { label: "Students Mentored", value: uniqueStudents },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <p className="text-2xl font-bold text-success">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <AlumniDashboardTabs
          pendingRequests={pendingRequests}
          confirmedMeetings={confirmedMeetings}
          defaultTab={defaultTab}
        />
      </section>
    </div>
  );
}
