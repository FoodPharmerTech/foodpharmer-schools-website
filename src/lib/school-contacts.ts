import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmail } from "@/lib/validate";

/**
 * Who hears about a school's bookings: the person who booked, plus the
 * principal and coordinator from the school form. If that gives nobody (the
 * team booked it, and the principal ticked "This is me"), the person who
 * registered the school.
 */
export async function schoolContacts(
  schoolId: string,
  bookedBy?: string | null,
) {
  const db = createAdminClient();
  const [school, priv] = await Promise.all([
    db
      .from("schools")
      .select("name, area, city, created_by")
      .eq("id", schoolId)
      .single(),
    db
      .from("school_private")
      .select("answers")
      .eq("school_id", schoolId)
      .maybeSingle(),
  ]);
  if (school.error) throw school.error;
  if (priv.error) throw priv.error;
  const answers = (priv.data?.answers ?? {}) as Record<string, unknown>;
  const clean = (list: unknown[]) => [
    ...new Set(
      list.map((e) =>
        String(e ?? "")
          .trim()
          .toLowerCase(),
      ),
    ),
  ];
  let emails = clean([
    await profileEmail(bookedBy),
    answers.dmEmail,
    answers.coEmail,
  ]).filter(isEmail);
  if (!emails.length)
    emails = clean([await profileEmail(school.data.created_by)]).filter(
      isEmail,
    );
  return {
    name: school.data.name as string,
    place: [school.data.area, school.data.city].filter(Boolean).join(", "),
    emails,
  };
}

async function profileEmail(id?: string | null) {
  if (!id) return null;
  const { data } = await createAdminClient()
    .from("profiles")
    .select("email")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  return data?.email ?? null;
}

/** Food Pharmer addresses invited to every training and told about new
 *  bookings, from the private setting TRAINING_INVITE_EMAILS
 *  (comma-separated; the code is public). */
export function teamEmails() {
  return (process.env.TRAINING_INVITE_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(isEmail);
}
