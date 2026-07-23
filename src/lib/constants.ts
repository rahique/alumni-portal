export const DEPARTMENTS = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Business Administration",
  "Architecture",
  "Law",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const BATCH_YEARS = Array.from(
  { length: 10 },
  (_, i) => new Date().getFullYear() - i,
);

export const MEETING_DURATIONS = [15, 30, 45, 60] as const;

export type UserRole = "student" | "alumni";

export type MeetingStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "completed"
  | "cancelled";
