import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

export function formatDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

export function parseRoleCompany(
  currentRole?: string | null,
  company?: string | null,
): { role: string; company: string | null } {
  if (currentRole && company) {
    return { role: currentRole, company };
  }
  if (currentRole?.includes(" at ")) {
    const [role, comp] = currentRole.split(" at ");
    return { role: role.trim(), company: comp.trim() };
  }
  return { role: currentRole || "Alumni", company: company || null };
}
