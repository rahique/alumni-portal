import { createClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/lib/actions/auth";
import { AlumniCard } from "@/components/AlumniCard";
import { EmptyState } from "@/components/EmptyState";

/**
 * The public alumni directory: every alumni profile, sorted by name.
 *
 * Open to visitors as well as members, so we work out the viewer's role and pass
 * it to each card, which decides whether to show the star and booking button.
 */
export default async function GalleryPage() {
  const supabase = await createClient();
  const role = await getCurrentUserRole();

  const { data: alumni } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "alumni")
    .order("full_name");

  const alumniList = alumni ?? [];
  const starredIds = await getStarredAlumniIds(supabase, role);

  // Cards understand "guest"; getCurrentUserRole() returns null for visitors.
  const viewerRole = role ?? "guest";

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
          {alumniList.map((profile) => (
            <AlumniCard
              key={profile.id}
              alumni={profile}
              isStarred={starredIds.has(profile.id)}
              viewerRole={viewerRole}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Collects the ids this student has already starred, so their saved cards render
 * with a filled star on the first paint.
 *
 * One query up front beats asking per card. Returns an empty Set for anyone who
 * isn't a signed-in student, since only students can save alumni.
 *
 * @returns {Promise<Set<string>>}
 */
async function getStarredAlumniIds(supabase, role) {
  if (role !== "student") return new Set();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return new Set();

  const { data: saved } = await supabase
    .from("saved_alumni")
    .select("alumni_id")
    .eq("student_id", user.id);

  return new Set(saved?.map((row) => row.alumni_id) ?? []);
}
