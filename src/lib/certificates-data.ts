import "server-only";
import { classesAndLabel } from "@/lib/classes";
import { createAdminClient } from "@/lib/supabase/admin";

/** Reads for certificates. Callers check who is asking first. */

export type CertificateDay = {
  id: string;
  class_date: string;
  /** The classes and sections it was for. */
  label: string | null;
  students_attended: number | null;
  /** Certificates made so far for this day. */
  made: number;
  batches: { student_count: number; created_at: string; by: string | null }[];
};

export type SchoolCertificates = {
  schoolName: string;
  blocked: boolean;
  /** Class days that took place, newest first. */
  days: CertificateDay[];
};

export async function schoolCertificates(
  schoolId: string,
): Promise<SchoolCertificates> {
  const db = createAdminClient();
  const [school, days] = await Promise.all([
    db
      .from("schools")
      .select("name, certificates_blocked")
      .eq("id", schoolId)
      .single(),
    db
      .from("class_days")
      .select(
        "id, class_date, label, classes, students_attended, certificate_batches(student_count, created_at, profiles(full_name))",
      )
      .eq("school_id", schoolId)
      .eq("status", "held")
      .order("class_date", { ascending: false }),
  ]);
  if (school.error) throw school.error;
  if (days.error) throw days.error;
  type Row = Omit<CertificateDay, "made" | "batches"> & {
    classes: number[];
    certificate_batches: {
      student_count: number;
      created_at: string;
      profiles: { full_name: string } | null;
    }[];
  };
  return {
    schoolName: school.data.name,
    blocked: school.data.certificates_blocked,
    days: (days.data as unknown as Row[]).map(
      ({ certificate_batches, classes, ...d }) => ({
        ...d,
        label: classesAndLabel({ classes, label: d.label }),
        made: certificate_batches.reduce((n, b) => n + b.student_count, 0),
        batches: certificate_batches
          .map((b) => ({
            student_count: b.student_count,
            created_at: b.created_at,
            by: b.profiles?.full_name ?? null,
          }))
          .sort((a, b) => b.created_at.localeCompare(a.created_at)),
      }),
    ),
  };
}

export type CertificateBatch = {
  id: string;
  school_id: string;
  student_count: number;
  created_at: string;
  class_days: { class_date: string; label: string | null } | null;
  schools: { name: string; city: string; certificates_blocked: boolean } | null;
  profiles: { full_name: string } | null;
};

/** Every list of certificates made, newest first, for the team. */
export async function allCertificateBatches() {
  const { data, error } = await createAdminClient()
    .from("certificate_batches")
    .select(
      "id, school_id, student_count, created_at, class_days(class_date, label), schools(name, city, certificates_blocked), profiles(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) throw error;
  return data as unknown as CertificateBatch[];
}
