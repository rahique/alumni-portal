import { createClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/lib/actions/auth";
import { AlumniCard } from "@/components/AlumniCard";
import { EmptyState } from "@/components/EmptyState";
import type { Profile } from "@/lib/types";

export default async function GalleryPage() {
  const supabase = await createClient();
  const role = await getCurrentUserRole();

  const { data: alumni } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "alumni")
    .order("full_name");

  const alumniList = (alumni ?? []) as Profile[];

  let starredIds = new Set<string>();
  if (role === "student") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: saved } = await supabase
        .from("saved_alumni")
        .select("alumni_id")
        .eq("student_id", user.id);
      starredIds = new Set(saved?.map((s) => s.alumni_id) ?? []);
    }
  }

  const viewerRole = role === "student" ? "student" : role === "alumni" ? "alumni" : "guest";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Alumni Gallery</h1>
        <p className="mt-2 text-muted-foreground">
          {alumniList.length} Alumni Found
        </p>
      </div>

      {alumniList.length === 0 ? (
        <EmptyState message="No alumni to display yet." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {alumniList.map((a) => (
            <AlumniCard
              key={a.id}
              alumni={a}
              isStarred={starredIds.has(a.id)}
              viewerRole={viewerRole}
            />
          ))}
        </div>
      )}
    </div>
  );
}
