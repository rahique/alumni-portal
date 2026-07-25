import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins Tailwind class names together and drops conflicting ones, so the
 * last class always wins (e.g. cn("p-2", "p-4") gives you "p-4").
 * Accepts strings, arrays, and conditional objects just like clsx does.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Turns a 24-hour time string from the database into something friendly.
 * "14:30" becomes "2:30 PM".
 */
export function formatTime(time) {
  const [hours, minutes] = time.split(":");
  const hour24 = parseInt(hours, 10);
  const meridiem = hour24 >= 12 ? "PM" : "AM";

  // Midnight and noon both map to 12 rather than 0.
  const hour12 = hour24 % 12 || 12;

  return `${hour12}:${minutes} ${meridiem}`;
}

/**
 * Formats a "YYYY-MM-DD" date as "Mon, Jan 5, 2026".
 * The "T00:00:00" suffix keeps the date in the user's local timezone —
 * without it the browser reads the string as UTC and can shift it a day.
 */
export function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Returns tomorrow's date as "YYYY-MM-DD".
 * Used as the earliest bookable day, since meetings need at least a day's notice.
 */
export function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split("T")[0];
}

/**
 * Works out an alumni's job title and employer for display.
 *
 * Older profiles stored both in a single field like "Engineer at Google",
 * so we split that apart when the dedicated company column is empty.
 * Falls back to the label "Alumni" when we know nothing about their job.
 *
 * @returns {{ role: string, company: string | null }}
 */
export function parseRoleCompany(currentRole, company) {
  if (currentRole && company) {
    return { role: currentRole, company };
  }

  if (currentRole?.includes(" at ")) {
    const [role, employer] = currentRole.split(" at ");
    return { role: role.trim(), company: employer.trim() };
  }

  return { role: currentRole || "Alumni", company: company || null };
}
