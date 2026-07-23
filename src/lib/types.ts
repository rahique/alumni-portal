import type { MeetingStatus, UserRole } from "./constants";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  department: string;
  batch_year: number;
  student_id?: string | null;
  job_title?: string | null;
  company?: string | null;
  location?: string | null;
  created_at: string;
}

export interface Meeting {
  id: string;
  student_id: string;
  alumni_id: string;
  topic: string;
  meeting_date: string;
  meeting_time: string;
  duration_minutes: number;
  status: MeetingStatus;
  meeting_link?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeetingWithProfiles extends Meeting {
  student?: Pick<Profile, "full_name" | "department">;
  alumni?: Pick<Profile, "full_name" | "job_title" | "company">;
}

export interface SavedAlumni {
  id: string;
  student_id: string;
  alumni_id: string;
  created_at: string;
}
