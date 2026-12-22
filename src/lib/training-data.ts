import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** Reads for training requests. Callers check who is asking first. */

export type Training = {
  id: string;
  school_id: string;
  requested_by: string | null;
  proposed_slots: string[];
  teachers: number | null;
  notes: string | null;
  status:
    "requested" | "team_proposed" | "confirmed" | "completed" | "cancelled";
  team_proposed_start: string | null;
  team_message: string | null;
  confirmed_start: string | null;
  meet_link: string | null;
  first_confirmed_start: string | null;
  times_moved: number;
  google_event_id: string | null;
  invited_emails: string[];
  created_at: string;
  updated_at: string;
};

const COLUMNS =
  "id, school_id, requested_by, proposed_slots, teachers, notes, status, team_proposed_start, team_message, confirmed_start, meet_link, first_confirmed_start, times_moved, google_event_id, invited_emails, created_at, updated_at";

/** The school's open request, else its most recent one, else null. */
export async function latestTraining(schoolId: string) {
  const { data, error } = await createAdminClient()
    .from("training_requests")
    .select(COLUMNS)
    .eq("school_id", schoolId)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw error;
  const rows = (data ?? []) as Training[];
  return (
    rows.find((r) =>
      ["requested", "team_proposed", "confirmed"].includes(r.status),
    ) ??
    rows[0] ??
    null
  );
}

export type TrainingWithSchool = Training & {
  schools: { name: string; city: string } | null;
  profiles: { full_name: string } | null;
};

/** A booked session that was moved after both sides agreed a time. */
export const isPostponed = (t: Training) =>
  t.status === "confirmed" && t.times_moved > 0;

/** Every request, for the team's list. */
export async function allTrainings() {
  const { data, error } = await createAdminClient()
    .from("training_requests")
    .select(
      `${COLUMNS}, schools(name, city), profiles!training_requests_requested_by_fkey(full_name)`,
    )
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) throw error;
  return (data ?? []) as unknown as TrainingWithSchool[];
}
