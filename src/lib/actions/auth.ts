"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEPARTMENTS } from "@/lib/constants";
import type { UserRole } from "@/lib/constants";

export type AuthState = {
  error?: string;
  success?: string;
};

function validateDepartment(dept: string): boolean {
  return DEPARTMENTS.includes(dept as (typeof DEPARTMENTS)[number]);
}

async function upsertProfile(data: {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  department: string;
  batch_year: number;
  student_id?: string;
  job_title?: string;
  company?: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").upsert(
    {
      id: data.id,
      full_name: data.full_name,
      email: data.email,
      role: data.role,
      department: data.department,
      batch_year: data.batch_year,
      student_id: data.student_id || null,
      job_title: data.job_title || null,
      company: data.company || null,
    },
    { onConflict: "id" },
  );
  return error;
}

async function ensureProfile(userId: string, expectedRole: UserRole) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (profile) return profile;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.id !== userId) return null;

  const meta = user.user_metadata ?? {};
  const error = await upsertProfile({
    id: userId,
    full_name: meta.full_name || user.email?.split("@")[0] || "User",
    email: user.email!,
    role: (meta.role as UserRole) || expectedRole,
    department: meta.department || DEPARTMENTS[0],
    batch_year: parseInt(meta.batch_year, 10) || new Date().getFullYear(),
    student_id: meta.student_id,
    job_title: meta.job_title,
    company: meta.company,
  });

  if (error) return null;

  const { data: created } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return created;
}

export async function signUpStudent(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const full_name = formData.get("full_name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm_password = formData.get("confirm_password") as string;
  const department = formData.get("department") as string;
  const batch_year = parseInt(formData.get("batch_year") as string, 10);
  const student_id = (formData.get("student_id") as string) || "";

  if (!full_name || !email || !password || !department || !batch_year) {
    return { error: "Please fill in all required fields." };
  }
  if (password !== confirm_password) {
    return { error: "Passwords do not match." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  if (!validateDepartment(department)) {
    return { error: "Invalid department selected." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        role: "student",
        department,
        batch_year: String(batch_year),
        student_id,
      },
    },
  });

  if (error) {
    if (
      error.message.toLowerCase().includes("already registered") ||
      error.message.toLowerCase().includes("already been registered")
    ) {
      return { error: "An account with this email already exists. Please sign in." };
    }
    if (error.message.toLowerCase().includes("rate limit")) {
      return {
        error:
          "Email rate limit exceeded. Wait a few minutes, or disable Confirm email in Supabase Auth settings for local testing.",
      };
    }
    return { error: error.message };
  }

  if (!data.user) {
    return { error: "Failed to create account." };
  }

  // Supabase returns a fake user (no identities) when email already exists + confirm email is on
  if (!data.session && (data.user.identities?.length ?? 0) === 0) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  // If no session was returned (confirm-email flow), sign in immediately.
  // Email is auto-confirmed at the DB level, so this succeeds.
  if (!data.session) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      return {
        success:
          "Account created! Please check your email to confirm before signing in.",
      };
    }
  }

  const profileError = await upsertProfile({
    id: data.user.id,
    full_name,
    email,
    role: "student",
    department,
    batch_year,
    student_id,
  });
  if (profileError) {
    return { error: `Account created but profile failed: ${profileError.message}` };
  }
  redirect("/student/dashboard");
}

export async function signUpAlumni(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const full_name = formData.get("full_name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm_password = formData.get("confirm_password") as string;
  const department = formData.get("department") as string;
  const batch_year = parseInt(formData.get("batch_year") as string, 10);
  const role_company = (formData.get("role_company") as string) || "";

  let job_title = "";
  let company = "";
  if (role_company.includes(" at ")) {
    const [role, comp] = role_company.split(" at ");
    job_title = role.trim();
    company = comp.trim();
  } else if (role_company) {
    job_title = role_company.trim();
  }

  if (!full_name || !email || !password || !department || !batch_year) {
    return { error: "Please fill in all required fields." };
  }
  if (password !== confirm_password) {
    return { error: "Passwords do not match." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  if (!validateDepartment(department)) {
    return { error: "Invalid department selected." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        role: "alumni",
        department,
        batch_year: String(batch_year),
        job_title,
        company,
      },
    },
  });

  if (error) {
    if (
      error.message.toLowerCase().includes("already registered") ||
      error.message.toLowerCase().includes("already been registered")
    ) {
      return { error: "An account with this email already exists. Please sign in." };
    }
    if (error.message.toLowerCase().includes("rate limit")) {
      return {
        error:
          "Email rate limit exceeded. Wait a few minutes, or disable Confirm email in Supabase Auth settings for local testing.",
      };
    }
    return { error: error.message };
  }

  if (!data.user) {
    return { error: "Failed to create account." };
  }

  if (!data.session && (data.user.identities?.length ?? 0) === 0) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  // If no session was returned (confirm-email flow), sign in immediately.
  // Email is auto-confirmed at the DB level, so this succeeds.
  if (!data.session) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      return {
        success:
          "Account created! Please check your email to confirm before signing in.",
      };
    }
  }

  const profileError = await upsertProfile({
    id: data.user.id,
    full_name,
    email,
    role: "alumni",
    department,
    batch_year,
    job_title,
    company,
  });
  if (profileError) {
    return { error: `Account created but profile failed: ${profileError.message}` };
  }
  redirect("/alumni/dashboard");
}

export async function signInStudent(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Please enter email and password." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return { error: "Please confirm your email before signing in." };
    }
    return { error: "Invalid email or password." };
  }

  const profile =
    (await ensureProfile(data.user.id, "student")) ??
    (
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single()
    ).data;

  if (!profile || profile.role !== "student") {
    await supabase.auth.signOut();
    return {
      error: "This is an alumni account. Please use the alumni login page.",
    };
  }

  redirect("/student/dashboard");
}

export async function signInAlumni(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Please enter email and password." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return { error: "Please confirm your email before signing in." };
    }
    return { error: "Invalid email or password." };
  }

  const profile =
    (await ensureProfile(data.user.id, "alumni")) ??
    (
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single()
    ).data;

  if (!profile || profile.role !== "alumni") {
    await supabase.auth.signOut();
    return {
      error: "This is a student account. Please use the student login page.",
    };
  }

  redirect("/alumni/dashboard");
}

export async function signOutStudent() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/student/login");
}

export async function signOutAlumni() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/alumni/login");
}

export async function getCurrentUserRole(): Promise<UserRole | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return profile?.role ?? null;
}

export async function requireRole(role: UserRole) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(role === "student" ? "/student/login" : "/alumni/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect(role === "student" ? "/student/login" : "/alumni/login");
  }

  if (profile.role !== role) {
    redirect(
      profile.role === "student" ? "/student/dashboard" : "/alumni/dashboard",
    );
  }

  return { user, profile: profile as import("@/lib/types").Profile };
}
