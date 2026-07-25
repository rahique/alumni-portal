/**
 * Shared option lists used across signup forms, filters, and validation.
 * Keeping them in one place means a dropdown and its server-side check can
 * never drift apart.
 */

/** Departments a student or alumni can belong to. */
export const DEPARTMENTS = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Business Administration",
  "Architecture",
  "Law",
];

/** The last 10 graduation years, newest first (e.g. 2026, 2025, 2024...). */
export const BATCH_YEARS = Array.from(
  { length: 10 },
  (_, i) => new Date().getFullYear() - i,
);

/** Meeting lengths a student can pick when requesting a session. */
export const MEETING_DURATIONS = [15, 30, 45, 60];

/** The two kinds of accounts the portal supports. */
export const USER_ROLES = ["student", "alumni"];

/** Every state a meeting request can be in, from request to wrap-up. */
export const MEETING_STATUSES = [
  "pending",
  "confirmed",
  "declined",
  "completed",
  "cancelled",
];
