"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getTomorrowDate } from "@/lib/utils";
import { MEETING_DURATIONS } from "@/lib/constants";

/**
 * Server actions for bookmarking alumni and managing meeting requests.
 *
 * Each action returns `{ success: true }` or `{ error }` so the calling
 * component can show a message without throwing. After a write we call
 * revalidatePath() on the pages whose counts or lists just went stale.
 */

/**
 * Loads the signed-in user together with their role.
 *
 * Every action below starts with this, since the database is the only place we
 * trust for "who is this and what are they allowed to do" — a client could
 * always lie about being a student.
 *
 * @returns {Promise<{ user: object | null, role: string | null }>}
 */
async function getViewer(supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return { user, role: profile?.role ?? null };
}

/**
 * Stars or unstars an alumni for the current student — one call toggles it.
 *
 * If the bookmark already exists we delete it, otherwise we create it, so the
 * star button in the gallery doesn't have to track state on the server.
 *
 * @param {string} alumniId
 */
export async function toggleSavedAlumni(alumniId) {
  const supabase = await createClient();
  const { user, role } = await getViewer(supabase);

  if (!user) return { error: "Not authenticated" };
  if (role !== "student") return { error: "Only students can save alumni" };

  const { data: existing } = await supabase
    .from("saved_alumni")
    .select("id")
    .eq("student_id", user.id)
    .eq("alumni_id", alumniId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("saved_alumni")
      .delete()
      .eq("id", existing.id);

    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("saved_alumni").insert({
      student_id: user.id,
      alumni_id: alumniId,
    });

    if (error) return { error: error.message };
  }

  revalidatePath("/gallery");
  revalidatePath("/student/dashboard");
  return { success: true };
}

/**
 * Creates a pending meeting request from a student to an alumni.
 *
 * The request starts as "pending" and stays invisible on the student's calendar
 * until the alumni accepts it from their mentor dashboard.
 *
 * @param {object} _prevState  Previous form state (required by useActionState, unused).
 * @param {FormData} formData
 */
export async function requestMeeting(_prevState, formData) {
  const supabase = await createClient();
  const { user, role } = await getViewer(supabase);

  if (!user) return { error: "Not authenticated" };
  if (role !== "student") return { error: "Only students can request meetings" };

  const alumni_id = formData.get("alumni_id");
  const topic = formData.get("topic");
  const meeting_date = formData.get("meeting_date");
  const meeting_time = formData.get("meeting_time");
  const duration_minutes = parseInt(formData.get("duration_minutes"), 10);

  if (!alumni_id || !topic || !meeting_date || !meeting_time) {
    return { error: "Please fill in all required fields." };
  }

  // Both dates are "YYYY-MM-DD", so a plain string compare orders them correctly.
  if (meeting_date < getTomorrowDate()) {
    return { error: "Meeting date must be tomorrow or later." };
  }

  if (!MEETING_DURATIONS.includes(duration_minutes)) {
    return { error: "Invalid duration selected." };
  }

  const { error } = await supabase.from("meetings").insert({
    student_id: user.id,
    alumni_id,
    topic,
    meeting_date,
    meeting_time,
    duration_minutes,
    status: "pending",
  });

  if (error) return { error: error.message };

  revalidatePath("/student/dashboard");
  revalidatePath("/gallery");
  return { success: true };
}

/**
 * Confirms a pending request, optionally attaching a video call link.
 *
 * @param {string} meetingId
 * @param {string} [meetingLink] e.g. a Google Meet or Zoom URL.
 */
export async function acceptMeeting(meetingId, meetingLink) {
  return updateMeetingStatus(meetingId, {
    status: "confirmed",
    meeting_link: meetingLink || null,
  });
}

/**
 * Turns down a pending request. The student sees it as "declined" on their
 * dashboard; nothing is deleted, so there's still a record of the ask.
 *
 * @param {string} meetingId
 */
export async function declineMeeting(meetingId) {
  return updateMeetingStatus(meetingId, { status: "declined" });
}

/**
 * Shared write behind accept and decline.
 *
 * The extra `.eq()` filters are the real authorisation check: the update only
 * matches a row that belongs to this alumni and is still pending, so nobody can
 * answer someone else's request or flip an already-answered one.
 */
async function updateMeetingStatus(meetingId, changes) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("meetings")
    .update(changes)
    .eq("id", meetingId)
    .eq("alumni_id", user.id)
    .eq("status", "pending");

  if (error) return { error: error.message };

  revalidatePath("/alumni/dashboard");
  revalidatePath("/student/dashboard");
  return { success: true };
}
