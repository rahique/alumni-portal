/**
 * Shape reference for the rows we read out of Supabase.
 *
 * There are no runtime exports here — this file exists so you can look up what
 * a `profile` or `meeting` object actually contains without digging through the
 * SQL schema. Editors will also pick these typedefs up for autocomplete when
 * you reference them in a JSDoc comment, e.g. `@param {import("@/lib/types").Profile} p`.
 */

/**
 * A user account. The `role` field decides which dashboard they land on, and
 * which of the optional fields below are actually filled in.
 *
 * @typedef {Object} Profile
 * @property {string} id                      Matches the Supabase auth user id.
 * @property {string} full_name
 * @property {string} email
 * @property {"student" | "alumni"} role
 * @property {string} department
 * @property {number} batch_year              Year of enrolment or graduation.
 * @property {string | null} [student_id]     Students only.
 * @property {string | null} [job_title]      Alumni only.
 * @property {string | null} [company]        Alumni only.
 * @property {string | null} [location]       Alumni only.
 * @property {string} created_at
 */

/**
 * A mentoring session between one student and one alumni.
 *
 * @typedef {Object} Meeting
 * @property {string} id
 * @property {string} student_id                       Who asked for the session.
 * @property {string} alumni_id                        Who was asked.
 * @property {string} topic                            What the student wants to discuss.
 * @property {string} meeting_date                     "YYYY-MM-DD".
 * @property {string} meeting_time                     24-hour "HH:MM".
 * @property {number} duration_minutes
 * @property {"pending" | "confirmed" | "declined" | "completed" | "cancelled"} status
 * @property {string | null} [meeting_link]            Added by the alumni on accept.
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * A meeting joined with the other person's name, so cards can show who you're
 * meeting without a second query. Only one side is loaded per dashboard: the
 * student dashboard joins `alumni`, the mentor dashboard joins `student`.
 *
 * @typedef {Meeting & {
 *   student?: { full_name: string, department: string },
 *   alumni?: { full_name: string, job_title: string | null, company: string | null }
 * }} MeetingWithProfiles
 */

/**
 * A student's bookmark on an alumni profile ("starring" them in the gallery).
 *
 * @typedef {Object} SavedAlumni
 * @property {string} id
 * @property {string} student_id
 * @property {string} alumni_id
 * @property {string} created_at
 */

export {};
