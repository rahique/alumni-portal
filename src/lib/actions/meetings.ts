"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getTomorrowDate } from "@/lib/utils";
import { MEETING_DURATIONS } from "@/lib/constants";

export type ActionState = { error?: string; success?: boolean };

export async function toggleSavedAlumni(
  alumniId: string,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "student") {
    return { error: "Only students can save alumni" };
  }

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

export async function requestMeeting(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "student") {
    return { error: "Only students can request meetings" };
  }

  const alumni_id = formData.get("alumni_id") as string;
  const topic = formData.get("topic") as string;
  const meeting_date = formData.get("meeting_date") as string;
  const meeting_time = formData.get("meeting_time") as string;
  const duration_minutes = parseInt(
    formData.get("duration_minutes") as string,
    10,
  );

  if (!alumni_id || !topic || !meeting_date || !meeting_time) {
    return { error: "Please fill in all required fields." };
  }

  if (meeting_date < getTomorrowDate()) {
    return { error: "Meeting date must be tomorrow or later." };
  }

  if (!MEETING_DURATIONS.includes(duration_minutes as 15 | 30 | 45 | 60)) {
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

export async function acceptMeeting(
  meetingId: string,
  meetingLink?: string,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("meetings")
    .update({
      status: "confirmed",
      meeting_link: meetingLink || null,
    })
    .eq("id", meetingId)
    .eq("alumni_id", user.id)
    .eq("status", "pending");

  if (error) return { error: error.message };

  revalidatePath("/alumni/dashboard");
  revalidatePath("/student/dashboard");
  return { success: true };
}

export async function declineMeeting(meetingId: string): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("meetings")
    .update({ status: "declined" })
    .eq("id", meetingId)
    .eq("alumni_id", user.id)
    .eq("status", "pending");

  if (error) return { error: error.message };

  revalidatePath("/alumni/dashboard");
  revalidatePath("/student/dashboard");
  return { success: true };
}
