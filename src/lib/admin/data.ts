import "server-only";
import type { Answers } from "@/content/school-questions";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Reads for the admin pages. Call only after requireAdmin() or adminOrNull():
 * these use the secret key and return private contact details.
 */

/** Letters, digits, spaces and . ' - only, so a search can't break the query. */
export const cleanSearch = (raw: unknown) =>
  String(raw ?? "")
    .replace(/[^\p{L}\p{N} .'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
export type SearchParams = Record<string, string | string[] | undefined>;
export const param = (sp: SearchParams, key: string) => one(sp[key]) ?? "";

export type SchoolRow = {
  id: string;
  name: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  status: string;
  details: Answers;
  admin_notes: string | null;
  created_at: string;
  staffCount: number;
};

/** Schools, newest first, with how many confirmed staff have joined each. */
export async function listSchools(opts: { q?: string; status?: string } = {}) {
  const db = createAdminClient();
  let query = db
    .from("schools")
    .select(
      "id, name, area, city, state, pincode, status, details, admin_notes, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(5000);
  const q = cleanSearch(opts.q);
  if (q) {
    const like = `"%${q}%"`;
    query = query.or(
      `name.ilike.${like},city.ilike.${like},area.ilike.${like},state.ilike.${like},pincode.ilike.${like}`,
    );
  }
  if (opts.status) query = query.eq("status", opts.status);
  const [{ data: schools, error }, { data: links, error: linkError }] =
    await Promise.all([
      query,
      db
        .from("profiles")
        .select("school_id")
        .not("school_id", "is", null)
        .not("phone_verified_at", "is", null),
    ]);
  if (error) throw error;
  if (linkError) throw linkError;
  const counts = new Map<string, number>();
  for (const l of links) {
    if (l.school_id)
      counts.set(l.school_id, (counts.get(l.school_id) ?? 0) + 1);
  }
  return schools.map((s): SchoolRow => ({
    ...s,
    details: (s.details ?? {}) as Answers,
    staffCount: counts.get(s.id) ?? 0,
  }));
}

/** Private contact answers for many schools at once (for the spreadsheet). */
export async function privateAnswers(ids?: string[]) {
  let query = createAdminClient()
    .from("school_private")
    .select("school_id, answers");
  if (ids) query = query.in("school_id", ids);
  const { data, error } = await query;
  if (error) throw error;
  return new Map(data.map((r) => [r.school_id, (r.answers ?? {}) as Answers]));
}

export type PersonRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  account_type: string;
  school_id: string | null;
  school_name_input: string | null;
  registered_school: boolean;
  joined_school_at: string | null;
  phone_verified_at: string | null;
  is_active: boolean;
  created_at: string;
  schools: { name: string; city: string } | null;
};

const PERSON_COLUMNS =
  "id, full_name, email, phone, role, account_type, school_id, school_name_input, registered_school, joined_school_at, phone_verified_at, is_active, created_at, schools(name, city)";

export type PeopleFilter = "all" | "no-school" | "unconfirmed" | "off";

/** School staff and parents (not the team), newest first. */
export async function listPeople(
  opts: { q?: string; show?: PeopleFilter } = {},
) {
  let query = createAdminClient()
    .from("profiles")
    .select(PERSON_COLUMNS)
    .neq("account_type", "admin")
    .order("created_at", { ascending: false })
    .limit(5000);
  const q = cleanSearch(opts.q);
  if (q) {
    const like = `"%${q}%"`;
    const digits = q.replace(/\D/g, "");
    query = query.or(
      [
        `full_name.ilike.${like}`,
        `email.ilike.${like}`,
        `school_name_input.ilike.${like}`,
        ...(digits.length >= 3 ? [`phone.ilike."%${digits.slice(-10)}%"`] : []),
      ].join(","),
    );
  }
  switch (opts.show) {
    case "no-school":
      query = query
        .is("school_id", null)
        .not("phone_verified_at", "is", null)
        .eq("is_active", true);
      break;
    case "unconfirmed":
      query = query.is("phone_verified_at", null);
      break;
    case "off":
      query = query.eq("is_active", false);
      break;
  }
  const { data, error } = await query;
  if (error) throw error;
  return data as unknown as PersonRow[];
}

export async function getSchool(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = createAdminClient();
  const { data: school, error } = await db
    .from("schools")
    .select(
      "id, name, area, city, state, pincode, status, details, admin_notes, created_by, created_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!school) return null;
  const [{ data: priv }, { data: staff, error: staffError }] =
    await Promise.all([
      db
        .from("school_private")
        .select("answers")
        .eq("school_id", id)
        .maybeSingle(),
      db
        .from("profiles")
        .select(PERSON_COLUMNS)
        .eq("school_id", id)
        .order("joined_school_at", { ascending: true }),
    ]);
  if (staffError) throw staffError;
  return {
    ...school,
    details: (school.details ?? {}) as Answers,
    contacts: (priv?.answers ?? {}) as Answers,
    staff: (staff ?? []) as unknown as PersonRow[],
  };
}

export async function listTeam() {
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select(PERSON_COLUMNS)
    .eq("account_type", "admin")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as unknown as PersonRow[];
}

/** Start of the current week (Monday 00:00) in IST, as an ISO time. */
function startOfWeekIST(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600_000);
  const day = (ist.getUTCDay() + 6) % 7;
  const monday = Date.UTC(
    ist.getUTCFullYear(),
    ist.getUTCMonth(),
    ist.getUTCDate() - day,
  );
  return new Date(monday - 5.5 * 3600_000).toISOString();
}

export async function overview() {
  const db = createAdminClient();
  const weekStart = startOfWeekIST();
  const count = async (
    table: "schools" | "profiles",
    build: (q: ReturnType<typeof base>) => ReturnType<typeof base>,
  ) => {
    const { count: n, error } = await build(base(table));
    if (error) throw error;
    return n ?? 0;
  };
  function base(table: "schools" | "profiles") {
    return db.from(table).select("*", { count: "exact", head: true });
  }
  const people = (q: ReturnType<typeof base>) => q.neq("account_type", "admin");
  const [
    schools,
    schoolsThisWeek,
    staff,
    staffThisWeek,
    noSchool,
    unconfirmed,
    statusRows,
  ] = await Promise.all([
    count("schools", (q) => q),
    count("schools", (q) => q.gte("created_at", weekStart)),
    count("profiles", (q) =>
      people(q).not("phone_verified_at", "is", null).eq("is_active", true),
    ),
    count("profiles", (q) =>
      people(q)
        .not("phone_verified_at", "is", null)
        .gte("created_at", weekStart),
    ),
    count("profiles", (q) =>
      people(q)
        .not("phone_verified_at", "is", null)
        .is("school_id", null)
        .eq("is_active", true),
    ),
    count("profiles", (q) => people(q).is("phone_verified_at", null)),
    db.from("schools").select("status").limit(5000),
  ]);
  if (statusRows.error) throw statusRows.error;
  const byStatus = new Map<string, number>();
  for (const r of statusRows.data)
    byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
  return {
    schools,
    schoolsThisWeek,
    staff,
    staffThisWeek,
    noSchool,
    unconfirmed,
    byStatus,
  };
}
