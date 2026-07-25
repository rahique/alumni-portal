"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEPARTMENTS } from "@/lib/constants";

/**
 * Server actions for signing up, signing in, and signing out.
 *
 * Every action here returns a plain object so `useActionState` can render the
 * result in the form: `{ error }` shows a red banner, `{ success }` a green one.
 * On success most actions redirect instead of returning, so the browser lands
 * straight on the right dashboard.
 */

// Where each role goes after a successful login or signup.
const DASHBOARD_PATH = {
  student: "/student/dashboard",
  alumni: "/alumni/dashboard",
};

const LOGIN_PATH = {
  student: "/student/login",
  alumni: "/alumni/login",
};

// Shown when someone uses the wrong login page — keyed by the role that page
// expects, so the student page tells you about alumni accounts and vice versa.
const WRONG_ROLE_MESSAGE = {
  student: "This is an alumni account. Please use the alumni login page.",
  alumni: "This is a student account. Please use the student login page.",
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Pulls the fields that both signup forms share out of the submitted FormData.
 */
function readSharedSignUpFields(formData) {
  return {
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
    department: formData.get("department"),
    batch_year: parseInt(formData.get("batch_year"), 10),
  };
}

/**
 * Re-checks the signup form on the server, because the browser's `required`
 * attributes can be bypassed.
 *
 * @returns {string | null} An error message, or null when everything looks fine.
 */
function validateSignUpFields(fields) {
  const { full_name, email, password, confirm_password, department, batch_year } =
    fields;

  if (!full_name || !email || !password || !department || !batch_year) {
    return "Please fill in all required fields.";
  }
  if (password !== confirm_password) {
    return "Passwords do not match.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (!DEPARTMENTS.includes(department)) {
    return "Invalid department selected.";
  }

  return null;
}

/**
 * Splits the alumni signup's single "Current Role / Company" box into two
 * columns. "Engineer at Google" becomes { job_title: "Engineer", company: "Google" };
 * anything without " at " is treated as a job title on its own.
 */
function splitRoleAndCompany(roleCompany) {
  if (roleCompany.includes(" at ")) {
    const [jobTitle, company] = roleCompany.split(" at ");
    return { job_title: jobTitle.trim(), company: company.trim() };
  }

  return { job_title: roleCompany.trim(), company: "" };
}

/**
 * Rewrites Supabase's raw signup errors into something a user can act on.
 * Anything we don't recognise is passed through unchanged.
 */
function describeSignUpError(error) {
  const message = error.message.toLowerCase();

  if (
    message.includes("already registered") ||
    message.includes("already been registered")
  ) {
    return "An account with this email already exists. Please sign in.";
  }

  if (message.includes("rate limit")) {
    return (
      "Email rate limit exceeded. Wait a few minutes, or disable Confirm email " +
      "in Supabase Auth settings for local testing."
    );
  }

  return error.message;
}

/**
 * Writes a row into `profiles`, creating it or overwriting it if the user
 * already has one. Supabase Auth only stores the login credentials, so this is
 * where all the portal-specific details (department, batch, job) actually live.
 *
 * @returns The Supabase error, or null/undefined on success.
 */
async function upsertProfile(supabase, data) {
  const { error } = await supabase.from("profiles").upsert(
    {
      id: data.id,
      full_name: data.full_name,
      email: data.email,
      role: data.role,
      department: data.department,
      batch_year: data.batch_year,
      // Blank strings would show up as empty text in the UI, so store null.
      student_id: data.student_id || null,
      job_title: data.job_title || null,
      company: data.company || null,
    },
    { onConflict: "id" },
  );

  return error;
}

/**
 * Fetches a user's profile, rebuilding it from their auth metadata if it's
 * missing.
 *
 * This is a safety net: if a signup half-failed (account created but the
 * profile insert didn't land), the user would otherwise be permanently locked
 * out. Here we recover on their next login instead.
 *
 * @returns The profile row, or null if we couldn't find or recreate one.
 */
async function ensureProfile(supabase, userId, expectedRole) {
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

  // Fall back to whatever we stashed on the auth user at signup time.
  const meta = user.user_metadata ?? {};

  const error = await upsertProfile(supabase, {
    id: userId,
    full_name: meta.full_name || user.email?.split("@")[0] || "User",
    email: user.email,
    role: meta.role || expectedRole,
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

/**
 * The shared signup flow: create the auth account, make sure the user ends up
 * with a session, then save their profile.
 *
 * Both signup actions funnel through here; they only differ in the role and the
 * handful of role-specific profile fields they pass in.
 *
 * @param {object} args
 * @param {object} args.fields          Validated shared form fields.
 * @param {"student" | "alumni"} args.role
 * @param {object} args.roleFields      Extra profile columns for this role.
 * @returns {Promise<object | null>} A form state to show, or null to redirect.
 */
async function createAccount({ fields, role, roleFields }) {
  const { full_name, email, password, department, batch_year } = fields;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Copied onto the auth user so ensureProfile() can rebuild the profile
      // later if the insert below never happens.
      data: {
        full_name,
        role,
        department,
        batch_year: String(batch_year),
        ...roleFields,
      },
    },
  });

  if (error) {
    return { error: describeSignUpError(error) };
  }

  if (!data.user) {
    return { error: "Failed to create account." };
  }

  // Supabase deliberately returns a decoy user with no identities when the
  // email is already taken and email confirmation is switched on.
  if (!data.session && (data.user.identities?.length ?? 0) === 0) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  // No session means we're on the confirm-email flow. Emails are auto-confirmed
  // at the database level, so signing in right away normally just works and
  // saves the user a round trip through their inbox.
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

  const profileError = await upsertProfile(supabase, {
    id: data.user.id,
    full_name,
    email,
    role,
    department,
    batch_year,
    ...roleFields,
  });

  if (profileError) {
    return { error: `Account created but profile failed: ${profileError.message}` };
  }

  // null tells the caller everything worked and it's safe to redirect.
  return null;
}

/**
 * The shared login flow: check the password, then confirm the account is the
 * role this login page is for.
 *
 * @param {FormData} formData
 * @param {"student" | "alumni"} expectedRole
 * @returns {Promise<object | null>} A form state to show, or null to redirect.
 */
async function authenticate(formData, expectedRole) {
  const email = formData.get("email");
  const password = formData.get("password");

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
    // Deliberately vague: don't reveal whether the email exists.
    return { error: "Invalid email or password." };
  }

  const profile = await ensureProfile(supabase, data.user.id, expectedRole);

  // Students and alumni have separate login pages, so send anyone who used the
  // wrong one back out rather than dropping them on a dashboard they can't use.
  if (!profile || profile.role !== expectedRole) {
    await supabase.auth.signOut();
    return { error: WRONG_ROLE_MESSAGE[expectedRole] };
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Sign up                                                                   */
/* -------------------------------------------------------------------------- */

/** Registers a new student account and drops them on the student dashboard. */
export async function signUpStudent(_prevState, formData) {
  const fields = readSharedSignUpFields(formData);

  const validationError = validateSignUpFields(fields);
  if (validationError) return { error: validationError };

  const result = await createAccount({
    fields,
    role: "student",
    roleFields: { student_id: formData.get("student_id") || "" },
  });

  if (result) return result;

  redirect(DASHBOARD_PATH.student);
}

/** Registers a new alumni account and drops them on the mentor dashboard. */
export async function signUpAlumni(_prevState, formData) {
  const fields = readSharedSignUpFields(formData);

  const validationError = validateSignUpFields(fields);
  if (validationError) return { error: validationError };

  const result = await createAccount({
    fields,
    role: "alumni",
    roleFields: splitRoleAndCompany(formData.get("role_company") || ""),
  });

  if (result) return result;

  redirect(DASHBOARD_PATH.alumni);
}

/* -------------------------------------------------------------------------- */
/*  Sign in / sign out                                                        */
/* -------------------------------------------------------------------------- */

/** Logs a student in via the student login page. */
export async function signInStudent(_prevState, formData) {
  const result = await authenticate(formData, "student");
  if (result) return result;

  redirect(DASHBOARD_PATH.student);
}

/** Logs an alumni in via the alumni login page. */
export async function signInAlumni(_prevState, formData) {
  const result = await authenticate(formData, "alumni");
  if (result) return result;

  redirect(DASHBOARD_PATH.alumni);
}

/** Ends the session and returns to the student login page. */
export async function signOutStudent() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH.student);
}

/** Ends the session and returns to the alumni login page. */
export async function signOutAlumni() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH.alumni);
}

/* -------------------------------------------------------------------------- */
/*  Reading the current user                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Returns "student", "alumni", or null for a signed-out visitor.
 * The header and gallery use this to decide what to render — it never redirects.
 *
 * @returns {Promise<"student" | "alumni" | null>}
 */
export async function getCurrentUserRole() {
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

/**
 * Guards a dashboard page. Call it at the top of a Server Component and it will
 * either hand back the signed-in user, or redirect them away:
 *
 *   - not signed in      → that role's login page
 *   - signed in as other → their own dashboard
 *
 * @param {"student" | "alumni"} role The role this page is built for.
 * @returns {Promise<{ user: object, profile: object }>}
 */
export async function requireRole(role) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(LOGIN_PATH[role]);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect(LOGIN_PATH[role]);
  }

  if (profile.role !== role) {
    redirect(DASHBOARD_PATH[profile.role]);
  }

  return { user, profile };
}
// Get the number of alumni
export async function getAlumniCount() {
  const supabase = await createClient();
  const response  = await supabase.from("profiles").select("*").eq("role", "alumni");
  const len = response.data.length;
  return len;
}
// Get the number of students
export async function getStudentsCount() {
  const supabase = await createClient();
  const response  = await supabase.from("profiles").select("*").eq("role", "student");
  const len = response.data.length;
  return len;
}