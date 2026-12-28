import "server-only";
import type { Level } from "@/lib/classes";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/training";

/** Reads for class days. Callers check who is asking first. */

export type ClassDay = {
  id: string;
  school_id: string;
  class_date: string;
  label: string | null;
  /** 1 to 12; empty on days made before classes were asked for. */
  classes: number[];
  status: "scheduled" | "held" | "cancelled";
  source: "school" | "team";
  first_date: string | null;
  times_moved: number;
  created_at: string;
  video_plays: {
    level: Level | null;
    started_at: string;
    watched_seconds: number;
    completed_at: string | null;
  }[];
};

const COLUMNS =
  "id, school_id, class_date, label, classes, status, source, first_date, times_moved, created_at, video_plays(level, started_at, watched_seconds, completed_at)";

export async function schoolClassDays(schoolId: string) {
  const { data, error } = await createAdminClient()
    .from("class_days")
    .select(COLUMNS)
    .eq("school_id", schoolId)
    .order("class_date");
  if (error) throw error;
  return (data ?? []) as ClassDay[];
}

export type ClassDayWithSchool = ClassDay & {
  schools: { name: string; city: string } | null;
};

export async function allClassDays() {
  const { data, error } = await createAdminClient()
    .from("class_days")
    .select(`${COLUMNS}, schools(name, city)`)
    .order("class_date")
    .limit(5000);
  if (error) throw error;
  return (data ?? []) as unknown as ClassDayWithSchool[];
}

/** A scheduled day whose date has passed and nobody marked it held. */
export const needsChecking = (d: ClassDay, today = todayIST()) =>
  d.status === "scheduled" && d.class_date < today;
