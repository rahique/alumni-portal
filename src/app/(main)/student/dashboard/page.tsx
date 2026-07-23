import { createClient } from "@/lib/supabase/server";
import { requireRole, signOutStudent } from "@/lib/actions/auth";
import { AlumniCard } from "@/components/AlumniCard";
import { MeetingCard } from "@/components/MeetingCard";
import { EmptyState } from "@/components/EmptyState";
import type { Profile, MeetingWithProfiles } from "@/lib/types";

export default async function StudentDashboardPage() {
  const { user, profile } = await requireRole("student");
  const supabase = await createClient();

  const { data: savedRows } = await supabase
    .from("saved_alumni")
    .select("alumni_id")
    .eq("student_id", user.id);

  const alumniIds = savedRows?.map((s) => s.alumni_id) ?? [];
  let savedAlumni: Profile[] = [];

  if (alumniIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .in("id", alumniIds)
      .order("full_name");
    savedAlumni = (data ?? []) as Profile[];
  }

  const { data: meetings } = await supabase
    .from("meetings")
    .select(`
      *,
      alumni:profiles!alumni_id(full_name, job_title, company)
    `)
    .eq("student_id", user.id)
    .order("meeting_date", { ascending: false });

  const meetingList = (meetings ?? []) as MeetingWithProfiles[];

  const pendingCount = meetingList.filter((m) => m.status === "pending").length;
  const confirmedCount = meetingList.filter((m) => m.status === "confirmed").length;
  const completedCount = meetingList.filter((m) => m.status === "completed").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Student Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Welcome back, {profile.full_name}</p>
        </div>
        <form action={signOutStudent}>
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
          { label: "Saved Alumni", value: savedAlumni.length },
          { label: "Pending Requests", value: pendingCount },
          { label: "Confirmed Meetings", value: confirmedCount },
          { label: "Completed", value: completedCount },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <p className="text-2xl font-bold text-success">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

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
              {savedAlumni.map((a) => (
                <AlumniCard
                  key={a.id}
                  alumni={a}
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
              {meetingList.map((m) => (
                <MeetingCard key={m.id} meeting={m} viewerRole="student" />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
